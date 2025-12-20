import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import baseLogger from "../../shared/utils/logger.util";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import sendResponse from "../../shared/utils/success-response.util";
import { loginUserDto } from "../dto/login-user.dto";
import { generateAuthToken } from "../helper/jwt-token-generator.helper";
import { getUserByEmail } from "../../shared/aws/dynamodb/repository/auth-table.repository";

const logger = baseLogger.createChild({
    serviceName: "user login service"
})

// This lambda is responsible for issuing auth token to organiser and attedee
export const userLoginHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        logger.info("auth token issuer triggered");
        const queryParams = event.queryStringParameters ?? {};

        const requestPayload = loginUserDto.safeParse(queryParams);
        if (!requestPayload.success) {
            return sendResponse(400, { status: "error", message: requestPayload.error?.issues[0].message })
        }

        const { email } = requestPayload.data;

        // get the user using email
        const {Items} = await getUserByEmail(email);

        if(!Items || Items.length === 0) {
            return sendResponse(404, {status: "error", message: "Email doesn't exist"});
        }

        const userName = Items[0].userName;
        const userId = Items[0].userId;
        const userType = Items[0].userType;

        const authToken = generateAuthToken(userId, userType, userName, email);
        
        return sendResponse(200, { status: "success", message: "Auth token created Successfully", userId : userId, authToken: authToken });
    } catch (error) {
        return sendErrorResponse(error);
    }
}