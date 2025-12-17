import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import logger from "../../shared/utils/logger.util";
logger.appendKeys({ serviceName: "deleteEventService" });
import { deleteEventDto } from "../dto/delete-event.dto";
import sendResponse from "../../shared/utils/success-response.util";
import { deleteEvent, getEvent } from "../repository/ddb.repository";

export const deleteEventHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        logger.info("Delete event handler triggered");
        let queryParams = event.queryStringParameters ?? {};

        const requestPayload = deleteEventDto.safeParse(queryParams);
        if (!requestPayload.success) {
            return sendResponse(400, { status: "error", message: requestPayload.error?.issues[0].message })
        }

        const { eventId, organiserId } = requestPayload.data;

        const record = await getEvent(eventId, organiserId);

        if(!record.Item) {
            return sendResponse(404, { status: "error", message: "Event not found"});
        }
        
        const response = await deleteEvent(eventId, organiserId);
        logger.info(`${JSON.stringify(response)}`);
        return sendResponse(200, { status: "success", message: "Event deleted successfully"});
    } catch (error) {
        return sendErrorResponse(error);
    }
}