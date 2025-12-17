import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import logger from "../../shared/utils/logger.util";
logger.appendKeys({ serviceName: "deleteEventService" });
import sendResponse from "../../shared/utils/success-response.util";

export const updateEventHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        logger.info("update event handler triggered");

        return sendResponse(200, { status: "success", message: "Event updated successfully" })
    } catch (error) {
        return sendErrorResponse(error);
    }
}