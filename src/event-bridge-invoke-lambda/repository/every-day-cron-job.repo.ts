import ddbClient from "../../shared/aws/dynamodb/config/ddb.client";
import { QueryCommand, QueryCommandOutput } from "@aws-sdk/lib-dynamodb";

const EVENT_MANAGEMENT_SINGLE_TABLE = process.env.EVENT_MANAGEMENT_SINGLE_TABLE;

if(!EVENT_MANAGEMENT_SINGLE_TABLE) {
    console.error("EVENT_MANAGEMENT_SINGLE_TABLE is not passed in env");
    throw new Error("EVENT_MANAGEMENT_SINGLE_TABLE is not passed in env");
}


export const getAllEvents = async(): Promise<QueryCommandOutput> =>{
    const today = new Date().toISOString();
    const tommorow = new Date(new Date().setDate(new Date().getDate() + 1)).toISOString();

    console.log(`today :: ${today}`);
    console.log(`tomorrow :: ${tommorow}`);

    const command = new QueryCommand({
        TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
        IndexName: 'GSI2_Table',
        KeyConditionExpression: 'entityType = :entityType AND timeOfVenue BETWEEN :startDate AND :endDate',
        ExpressionAttributeValues: {
            ':entityType': 'EVENT',
            ':startDate' : today,
            ':endDate': tommorow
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

// export const getAllAttendeesBy