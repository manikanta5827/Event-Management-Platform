import ddbClient from "../../shared/aws/dynamodb/config/ddb.client";
import { GetCommand, GetCommandOutput, PutCommand, PutCommandOutput, QueryCommand, QueryCommandOutput, DeleteCommand, DeleteCommandOutput } from '@aws-sdk/lib-dynamodb';
import logger from "../../shared/utils/logger.util";
logger.appendKeys({ serviceName: "ddb-repository" });
import { EVENT_STATUS, DATA_TYPE } from "../../shared/types/ddb-global-statics.types";

const EVENT_MANAGEMENT_SINGLE_TABLE = process.env.EVENT_MANAGEMENT_SINGLE_TABLE;

if (!EVENT_MANAGEMENT_SINGLE_TABLE) {
    throw new Error('EVENT_MANAGEMENT_SINGLE_TABLE is not passed in env');
}

export const createNewEvent = async (eventId: string, eventName: string, organiserId: string, organiserName: string, placeOfVenue: string, timeOfVenue: string): Promise<PutCommandOutput> => {
    const command = new PutCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        Item: {
            PK: `EVENTID#${eventId}`,
            SK: `ORGANISERID#${organiserId}`,
            GSI1PK: `ORGANISERID#${organiserId}`,
            GSI1SK: eventName,
            GSI2PK: DATA_TYPE.EVENT,
            GSI2SK: timeOfVenue,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            organiserName: organiserName,
            eventName: eventName,
            lastNotified: null,
            dataType: DATA_TYPE.EVENT,
            eventStatus: EVENT_STATUS.PUBLISHED,
            placeOfVenue: placeOfVenue,
            timeOfVenue: timeOfVenue
        },
    })
    return await ddbClient.send(command);
}

export const queryEventByEventId = async (eventId: string): Promise<QueryCommandOutput> => {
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

export const queryEventByEventName = async (organiserId: string, eventName: string): Promise<QueryCommandOutput> => {
    const command = new QueryCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        IndexName: 'GSI1_Table',
        KeyConditionExpression: `GSI1PK = :organiserId AND begins_with(GSI1SK, :eventName)`,
        ExpressionAttributeValues: {
            ':organiserId': `ORGANISERID#${organiserId}`,
            ':eventName': `${eventName}`
        }
    })
    return await ddbClient.send(command);
}

export const getEvent = async (eventId: string, organiserId: string): Promise<GetCommandOutput> => {
    const command = new GetCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        Key: {
            PK: `EVENTID#${eventId}`,
            SK: `ORGANISERID#${organiserId}`
        }
    })
    return await ddbClient.send(command);
}

export const deleteEvent = async (eventId: string, organiserId: string): Promise<DeleteCommandOutput> => {
    const command = new DeleteCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        Key: {
            PK: `EVENTID#${eventId}`,
            SK: `ORGANISERID#${organiserId}`
        }
    })
    return await ddbClient.send(command);
}