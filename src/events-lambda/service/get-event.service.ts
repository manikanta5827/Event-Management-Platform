import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import logger from "../../shared/utils/logger.util";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import sendResponse from "../../shared/utils/success-response.util";
import { geteEventDto } from "../dto/get-event.dto";
logger.appendKeys({ serviceName: "getEventService" });
import { getEvent } from "../repository/ddb.repository";

export const getEventHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        logger.info("get event triggered");
        let pathParameters = event.pathParameters ?? {};

        const requestPayload = geteEventDto.safeParse(pathParameters);
        if (!requestPayload.success) {
            return sendResponse(400, { status: "error", message: requestPayload.error?.issues[0].message })
        }

        const { eventId } = requestPayload.data;
        const { Items } = await getEvent(eventId);

        if (!Items || Items.length == 0) {
            return sendResponse(404, { status: "error", message: "event not found" })
        }
        logger.info(`Item :: ${Items}`);
        return sendResponse(200, { status: "success", message: "event retrived successfully", event: Items[0] })
    } catch (error) {
        return sendErrorResponse(error);
    }
}