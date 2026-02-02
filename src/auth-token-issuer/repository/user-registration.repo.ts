import ddbClient from "../../shared/aws/dynamodb/config/ddb.client";
import { PutCommand, PutCommandOutput } from "@aws-sdk/lib-dynamodb";
import { USER_TYPE } from "../../shared/types/ddb-global-statics.types";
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