import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import baseLogger from "../shared/utils/logger.util";
import sendErrorResponse from "../shared/utils/failure-response.util";
import sendResponse from "../shared/utils/success-response.util";
import { userLoginDto } from "./dto/user-login.dto";
import generateRandomUUID from "../events-lambda/helper/uuid-generator.helper";
import { generateAuthToken } from "./helper/jwt-token-generator.helper";

const logger = baseLogger.createChild({
    serviceName: "authTokenIssuer"
})

// This lambda is responsible for issuing auth token to organiser and attedee
export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        logger.info("auth token issuer triggered");
        const body = event.body ? JSON.parse(event.body as string) : {};
        const requestPayload = userLoginDto.safeParse(body);

        if (!requestPayload.success) {
            return sendResponse(400, { status: "error", message: requestPayload.error?.issues[0].message })
        }

        const { userType, userName } = requestPayload.data;
        const userId = generateRandomUUID();
        const authToken = generateAuthToken(userId, userType, userName);
        logger.info(`authtoken :: ${authToken}`);
        return sendResponse(201, { status: "success", message: "Auth token created Successfully", userId : userId, authToken: authToken });
    } catch (error) {
        return sendErrorResponse(error);
    }
}