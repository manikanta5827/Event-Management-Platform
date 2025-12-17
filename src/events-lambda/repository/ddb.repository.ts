import ddbClient from "../../shared/aws/dynamodb/config/ddb.client";
import { GetCommand, GetCommandOutput, PutCommand, PutCommandOutput } from '@aws-sdk/lib-dynamodb';
import logger from "../../shared/utils/logger.util";
logger.appendKeys({ serviceName: "ddb-repository" });

const EVENT_MANAGEMENT_SINGLE_TABLE = process.env.EVENT_MANAGEMENT_SINGLE_TABLE;

if (!EVENT_MANAGEMENT_SINGLE_TABLE) {
    throw new Error('EVENT_MANAGEMENT_SINGLE_TABLE is not passed in env');
}

export const createNewEvent = async (eventId: string, eventName: string, organiserId: string, organiserName: string): Promise<PutCommandOutput> => {
    const response = await ddbClient.send(
        new PutCommand({
            TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
            Item: {
                PK: `EVENTID#${eventId}`,
                SK: `ORGANISERID#${organiserId}`,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                organiserName: organiserName,
                eventName: `${eventName}_${getRandomInt(100, 200)}`,
                lastNotified: null,
                type: "EVENT",
                status: "PUBLISHED",
                noOfAttendees: 0
            },
        }),
    );
    return response;
}

export const getEvent = async (eventId: string): Promise<GetCommandOutput> => {
    const data = await ddbClient.send(
        new GetCommand({
            TableName: EVENT_MANAGEMENT_SINGLE_TABLE,
            Key: {
                PK: `EVENTID#${eventId}`
            }
        })
    );
    return data;
}

function getRandomInt(min: number, max: number) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}