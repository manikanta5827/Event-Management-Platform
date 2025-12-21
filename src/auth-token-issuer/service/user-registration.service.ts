import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import baseLogger from "../../shared/utils/logger.util";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import sendResponse from "../../shared/utils/success-response.util";
import { createUserDto } from "../dto/create-user.dto";
import generateRandomUUID from "../../events-lambda/helper/uuid-generator.helper";
import { getUserByEmail } from "../repository/user-login.repo";
import { createUser } from "../repository/user-registration.repo";

const logger = baseLogger.createChild({
    serviceName: "user registration service"
})
export const userRegistrationHandler =async(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> =>{
    try {
        logger.info("user registration service triggered");
        const body = event.body ? JSON.parse(event.body as string) : {};
        const requestPayload = createUserDto.safeParse(body);

        if (!requestPayload.success) {
            return sendResponse(400, { status: "error", message: requestPayload.error?.issues[0].message })
        }

        const { userType, userName, email } = requestPayload.data;
        const userId = generateRandomUUID();

        // check if user exist with same email
        const { Items } = await getUserByEmail(email);

        if(!Items || Items.length >0) {
            return sendResponse(400, {status: "error", message: "Email is already taken, try with new email"});
        }

        // create user
        await createUser(userId, userType, userName, email);
        return sendResponse(201, {status: "success", message: "user created successfully"});
    } catch (error) {
        return sendErrorResponse(error);
    }
}