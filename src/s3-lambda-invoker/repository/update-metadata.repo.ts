import { UpdateCommand, UpdateCommandOutput } from "@aws-sdk/lib-dynamodb";
import ddbClient from "../../shared/aws/dynamodb/config/ddb.client";

const EVENT_MANAGEMENT_SINGLE_TABLE = process.env.EVENT_MANAGEMENT_SINGLE_TABLE;

if (!EVENT_MANAGEMENT_SINGLE_TABLE) {
    throw new Error('EVENT_MANAGEMENT_SINGLE_TABLE is not passed in env');
}

// main table
export const updateMaterialMetadata = async (eventId: string, materialId: string, fileSize: number, sourceIP: string): Promise<UpdateCommandOutput> => {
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