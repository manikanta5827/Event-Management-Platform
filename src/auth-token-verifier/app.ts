import { APIGatewayTokenAuthorizerEvent, APIGatewayAuthorizerResult } from "aws-lambda";
import jwt from "jsonwebtoken";
import baseLogger from "../shared/utils/logger.util";
import { authTokenPayload } from "../shared/types/auth-token-payload.types";

const logger = baseLogger.createChild({
    serviceName: "authTokenVerifier"
})

const AUTH_SECRET = process.env.AUTH_SECRET;

if (!AUTH_SECRET) {
    throw new Error(`AUTH_SECRET is not passed in env`);
}

export const handler = async (event: APIGatewayTokenAuthorizerEvent): Promise<APIGatewayAuthorizerResult> => {
    try {
        logger.info("Auth Token Verifier Triggered", JSON.stringify(event));

        const token = event.authorizationToken.replace("Bearer ", "");
        const decoded = jwt.verify(token, AUTH_SECRET) as authTokenPayload;
        logger.info(`${JSON.stringify(decoded)}`);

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
            context: { ...decoded }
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