import ddbClient from "../config/ddb.client";
import { GetCommand, GetCommandOutput, PutCommand, PutCommandOutput, QueryCommand, QueryCommandOutput, DeleteCommand, DeleteCommandOutput, UpdateCommand, UpdateCommandOutput, BatchWriteCommand } from '@aws-sdk/lib-dynamodb';
import baseLogger from "../../../utils/logger.util";
import { EVENT_STATUS, ENTITY_TYPE, APPROVAL_STATUS } from "../../../types/ddb-global-statics.types";
import { deleteMultipleObjects } from "../../s3/helper/delete-multiple-objects.helper";

const logger = baseLogger.createChild({
    serviceName: "ddb-repository"
})

const EVENT_MANAGEMENT_SINGLE_TABLE = process.env.EVENT_MANAGEMENT_SINGLE_TABLE;

if (!EVENT_MANAGEMENT_SINGLE_TABLE) {
    throw new Error('EVENT_MANAGEMENT_SINGLE_TABLE is not passed in env');
}


// main table
export const createEvent = async (eventId: string, eventName: string, organiserId: string, organiserName: string, placeOfVenue: string, timeOfVenue: string): Promise<PutCommandOutput> => {
    const command = new PutCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        Item: {
            PK: `EVENTID#${eventId}`,
            SK: `ORGANISERID#${organiserId}`,
            GSI1PK: `ORGANISERID#${organiserId}`,
            GSI1SK: eventName,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            organiserId: organiserId,
            organiserName: organiserName,
            eventName: eventName,
            lastNotified: null,
            dataType: ENTITY_TYPE.EVENT,
            eventStatus: EVENT_STATUS.PUBLISHED,
            placeOfVenue: placeOfVenue,
            timeOfVenue: timeOfVenue
        },
    })
    return await ddbClient.send(command);
}

// main table
export const queryEventByEventIdAndOrganiser = async (eventId: string): Promise<QueryCommandOutput> => {
    const command = new QueryCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        KeyConditionExpression: 'PK = :eventId AND begins_with(SK, :organiserId)',
        ExpressionAttributeValues: {
            ':eventId': `EVENTID#${eventId}`,
            ':organiserId': 'ORGANISERID#'
        }
    })
    return await ddbClient.send(command);
}

// main table
export const queryEventByEventIdAndAttendee = async (eventId: string): Promise<QueryCommandOutput> => {
    const command = new QueryCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        KeyConditionExpression: 'PK = :eventId AND begins_with(SK, :attendeeId)',
        ExpressionAttributeValues: {
            ':eventId': `EVENTID#${eventId}`,
            ':attendeeId': 'ATTENDEEID#'
        }
    })
    return await ddbClient.send(command);
}

// using GSI1_Table
export const queryEventByOrganiserIdEventName = async (organiserId: string, eventName: string): Promise<QueryCommandOutput> => {
    const command = new QueryCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        IndexName: 'GSI1_Table',
        KeyConditionExpression: 'GSI1PK = :organiserId AND GSI1SK = :eventName',
        ExpressionAttributeValues: {
            ':organiserId': `ORGANISERID#${organiserId}`,
            ':eventName': `${eventName}`
        }
    })
    return await ddbClient.send(command);
}

// main table
export const getEventByEventIdOrganiserId = async (eventId: string, organiserId: string): Promise<GetCommandOutput> => {
    const command = new GetCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        Key: {
            PK: `EVENTID#${eventId}`,
            SK: `ORGANISERID#${organiserId}`
        }
    })
    return await ddbClient.send(command);
}

// main table
export const getEventByEventIdAttendeeId = async (eventId: string, attendeeId: string): Promise<GetCommandOutput> => {
    const command = new GetCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        Key: {
            PK: `EVENTID#${eventId}`,
            SK: `ATTENDEEID#${attendeeId}`
        }
    })
    return await ddbClient.send(command);
}

// main table
export const updateEvent = async (eventId: string, organiserId: string, eventName: string | undefined, placeOfVenue: string | undefined, timeOfVenue: string | undefined, eventStatus: string | undefined): Promise<UpdateCommandOutput> => {

    let updateExpression = 'SET ';
    let ExpressionAttributeValues: Record<string, string> = {};
    let prev = false;
    if (eventName) {
        updateExpression += ' eventName = :eventName ';
        ExpressionAttributeValues[':eventName'] = eventName;
        prev = true;
    }

    if (placeOfVenue) {
        if (prev === true) updateExpression += ' , ';
        updateExpression += ' placeOfVenue = :placeOfVenue ';
        ExpressionAttributeValues[':placeOfVenue'] = placeOfVenue;
    }

    if (timeOfVenue) {
        if (prev === true) updateExpression += ' , ';
        updateExpression += ' timeOfVenue = :timeOfVenue ';
        ExpressionAttributeValues[':timeOfVenue'] = timeOfVenue;
    }

    if (eventStatus) {
        if (prev === true) updateExpression += ' , ';
        updateExpression += ' eventStatus = :eventStatus ';
        ExpressionAttributeValues[':eventStatus'] = eventStatus;
    }
    
    // update 'updatedAt field
    if (prev === true) updateExpression += ' , ';
    updateExpression += ' updatedAt = :updatedAt ';
    ExpressionAttributeValues[':updatedAt'] = new Date().toISOString();

    logger.info(updateExpression);
    logger.info(`${JSON.stringify(ExpressionAttributeValues)}`);

    const command = new UpdateCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        Key: {
            PK: `EVENTID#${eventId}`,
            SK: `ORGANISERID#${organiserId}`
        },
        UpdateExpression: updateExpression,
        ExpressionAttributeValues: ExpressionAttributeValues,
        ReturnValues: "ALL_NEW"
    })
    return await ddbClient.send(command);
}

// main table
export const updateAttendeeRegistrationStatus = async (eventId: string, attendeeId: string, approvalStatus: APPROVAL_STATUS): Promise<UpdateCommandOutput> => {
    const command = new UpdateCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        Key: {
            PK: `EVENTID#${eventId}`,
            SK: `ATTENDEEID#${attendeeId}`
        },
        UpdateExpression: 'SET approvalStatus = :approvalStatus',
        ExpressionAttributeValues: {
            ':approvalStatus': approvalStatus
        },
        ReturnValues: "ALL_NEW"
    })
    return await ddbClient.send(command);
}

// main table
export const deleteEvent = async (eventId: string) => {
    const pkValue = `EVENTID#${eventId}`;

    const queryParams = {
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        KeyConditionExpression: "PK = :pk",
        ExpressionAttributeValues: { ":pk": pkValue },
        ProjectionExpression: "PK, SK",
    };

    // fetch all the records related to the event
    const { Items } = await ddbClient.send(new QueryCommand(queryParams));

    if (!Items || Items.length === 0) return;

    // collect all material ids
    const materilIds = Items.map((item) => ({
        Key: item.SK.split('#')[1]
    }))

    // delete s3 objects
    await deleteMultipleObjects(materilIds);

    const deleteRequests = Items.map((item) => ({
        DeleteRequest: {
            Key: { PK: item.PK, SK: item.SK },
        },
    }));

    // batch delete the records
    for (let i = 0; i < deleteRequests.length; i += 25) {
        const chunk = deleteRequests.slice(i, i + 25);

        await ddbClient.send(
            new BatchWriteCommand({
                RequestItems: {
                    [EVENT_MANAGEMENT_SINGLE_TABLE]: chunk,
                },
            })
        );
    }
};

// using GSI1-table
export const queryEventsByOrganiserId = async (organiserId: string): Promise<QueryCommandOutput> => {
    const command = new QueryCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        IndexName: 'GSI1_Table',
        KeyConditionExpression: 'GSI1PK = :organiserId',
        ExpressionAttributeValues: {
            ':organiserId': `ORGANISERID#${organiserId}`
        }
    })
    return await ddbClient.send(command);
}

// using GSI3_Table
export const queryEventsByStatus = async (eventStatus: string): Promise<QueryCommandOutput> => {
    const command = new QueryCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        IndexName: 'GSI3_Table',
        KeyConditionExpression: 'eventStatus = :eventStatus',
        ExpressionAttributeValues: {
            ':eventStatus': eventStatus
        }
    })
    return await ddbClient.send(command);
}

// main table
export const createRegistrationForUser = async (eventId: string, attendeeId: string, attendeeName: string, organiserName: string): Promise<PutCommandOutput> => {
    const command = new PutCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        Item: {
            PK: `EVENTID#${eventId}`,
            SK: `ATTENDEEID#${attendeeId}`,
            GSI1PK: `ATTENDEEID#${attendeeId}`,
            GSI1SK: APPROVAL_STATUS.PENDING,
            attendeeName: attendeeName,
            organiserName: organiserName,
            dataType: ENTITY_TYPE.REGISTRATION,
            approvalStatus: APPROVAL_STATUS.PENDING,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
    })
    return await ddbClient.send(command);
}

// GSI1_Table
export const queryEventByAttendeeId = async (attendeeId: string): Promise<QueryCommandOutput> => {
    const command = new QueryCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        IndexName: 'GSI1_Table',
        KeyConditionExpression: 'GSI1PK = :attendeeId',
        ExpressionAttributeValues: {
            ':attendeeId': `ATTENDEEID#${attendeeId}`
        }
    })
    return await ddbClient.send(command);
}

// main table
export const createMetadataObject = async (eventId: string, materialId: string, objectPath: string, uploadedBy: string): Promise<UpdateCommandOutput> => {
    const command = new PutCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        Item: {
            PK: `EVENTID#${eventId}`,
            SK: `MATERIALID#${materialId}`,
            objectPath: objectPath,
            fileKey: materialId,
            uploadedBy: uploadedBy,
            dataType: ENTITY_TYPE.MATERIAL,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        },
    })
    return await ddbClient.send(command);
}

// main table
export const updateMetadataObject = async (eventId: string, materialId: string, fileSize: number, sourceIP: string): Promise<UpdateCommandOutput> => {
    const command = new UpdateCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        Key: {
            PK: `EVENTID#${eventId}`,
            SK: `MATERIALID#${materialId}`,
        },
        UpdateExpression: 'SET #fileSize = :fileSize , #sourceIP = :sourceIP',
        ExpressionAttributeNames: {
            '#fileSize': 'fileSize',
            '#sourceIP': 'sourceIP'
        },
        ExpressionAttributeValues: {
            ':fileSize': fileSize,
            ':sourceIP': sourceIP
        },
        ReturnValues: "ALL_NEW"
    })
    return await ddbClient.send(command);
}

export const queryMaterialsByEventId = async (eventId: string): Promise<QueryCommandOutput> => {
    const command = new QueryCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        KeyConditionExpression: 'PK = :eventId AND begins_with(SK, :materialId)',
        ExpressionAttributeValues: {
            ':eventId': `EVENTID#${eventId}`,
            ':materialId': 'MATERIALID#'
        }
    })
    return await ddbClient.send(command);
}

export const getMaterialByEventIdAndMaterialId = async (eventId: string, materialId: string): Promise<GetCommandOutput> => {
    const command = new GetCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        Key: {
            PK: `EVENTID#${eventId}`,
            SK: `MATERIALID#${materialId}`
        }
    })
    return await ddbClient.send(command);
}

// main table
export const deleteMaterial = async (eventId: string, materialId: string): Promise<DeleteCommandOutput> => {
    const command = new DeleteCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        Key: {
            PK: `EVENTID#${eventId}`,
            SK: `MATERIALID#${materialId}`
        }
    })
    return await ddbClient.send(command);
}