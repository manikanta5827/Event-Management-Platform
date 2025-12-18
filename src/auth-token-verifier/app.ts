import { APIGatewayTokenAuthorizerEvent, APIGatewayAuthorizerResult } from "aws-lambda";
import jwt from "jsonwebtoken";
import logger from "../shared/utils/logger.util";
logger.appendKeys({ serviceName: "authTokenVerifier" })

const AUTH_SECRET = process.env.AUTH_SECRET;

if (!AUTH_SECRET) {
    throw new Error(`AUTH_SECRET is not passed in env`);
}

export const handler = async (event: APIGatewayTokenAuthorizerEvent): Promise<APIGatewayAuthorizerResult> => {
    console.log("Auth event:", JSON.stringify(event));

    const token = event.authorizationToken.replace("Bearer ", "");
    try {
        const decoded = jwt.verify(token, AUTH_SECRET);
        logger.info(`${JSON.stringify(decoded)}`);
        // logger.info(d);

        return {
            principalId: "user",
            policyDocument: {
                Version: "2012-10-17",
                Statement: [
                    {
                        Action: "execute-api:Invoke",
                        Effect: "Allow",
                        Resource: event.methodArn,
                    },
                ],
            },
            context: {
                username: 'username'
            }
        };
    } catch (error) {
        return {
            principalId: "user",
            policyDocument: {
                Version: "2012-10-17",
                Statement: [
                    {
                        Action: "execute-api:Invoke",
                        Effect: "Deny",
                        Resource: event.methodArn,
                    },
                ],
            },
        };
    }
}