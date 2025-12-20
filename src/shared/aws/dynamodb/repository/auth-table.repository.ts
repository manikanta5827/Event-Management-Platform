import { USER_TYPE } from "../../../types/ddb-global-statics.types";
import ddbClient from "../config/ddb.client";
import { GetCommand, GetCommandOutput, PutCommand, PutCommandOutput,QueryCommand, QueryCommandOutput} from '@aws-sdk/lib-dynamodb';


const AUTH_TABLE = process.env.AUTH_TABLE;

if(!AUTH_TABLE) throw new Error("AUTH_TABLE is not passed in env");

// main auth table
export const createUser = async(userId: string, userType: USER_TYPE, userName: string, email: string):Promise<PutCommandOutput> =>{
    const command = new PutCommand({
        TableName: AUTH_TABLE,
        Item: {
            PK: `USERID#${userId}`,
            userId,
            userType,
            userName,
            email,
            GSI1PK: email,
            createdAt: new Date().toISOString(),
        },
    })
    return await ddbClient.send(command);
}

// main auth table
export const getUserById = async (userId: string) : Promise<GetCommandOutput> =>{
    const command = new GetCommand({
        TableName: AUTH_TABLE,
        Key: {
           PK: `USERID#${userId}`
        }
    })
    return await ddbClient.send(command);
}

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