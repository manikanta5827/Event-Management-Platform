import ddbClient from "../../shared/aws/dynamodb/config/ddb.client";
import { QueryCommand, QueryCommandOutput } from "@aws-sdk/lib-dynamodb";

const AUTH_TABLE = process.env.AUTH_TABLE;

if(!AUTH_TABLE) throw new Error("AUTH_TABLE is not passed in env");


// Auth_GSI1_Table
export const getUserByEmail = async (email: string) : Promise<QueryCommandOutput> =>{
    const command = new QueryCommand({
        TableName: AUTH_TABLE,
        IndexName: 'Auth_GSI1_Table',
        KeyConditionExpression: 'GSI1PK = :email',
        ExpressionAttributeValues: {
            ':email' : email
        }
    })
    return await ddbClient.send(command);
}