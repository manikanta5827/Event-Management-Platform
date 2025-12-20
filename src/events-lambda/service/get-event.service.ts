import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import baseLogger from "../../shared/utils/logger.util";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import sendResponse from "../../shared/utils/success-response.util";
import { getEventDto } from "../dto/get-event.dto";
import * as ddb from "../../shared/aws/dynamodb/repository/events-management-table.repository";
import { formatEventRecord } from "../helper/format-event-record.helper";

const logger = baseLogger.createChild({
    serviceName: "getEventService"
})

export const getEventHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        logger.info("get event handler triggered");

        // validate path params
        const pathParameters = event.pathParameters ?? {};

        const requestPayload = getEventDto.safeParse(pathParameters);
        if (!requestPayload.success) {
            return sendResponse(400, { status: "error", message: requestPayload.error?.issues[0].message })
        }

        const { eventId } = requestPayload.data;
        const { Items } = await ddb.queryEventByEventIdAndOrganiser(eventId);

        if (!Items || Items.length == 0) {
            return sendResponse(404, { status: "error", message: "Event not found" })
        }
        logger.info(`Item :: ${JSON.stringify(Items)}`);

        // format the response
        const response = formatEventRecord(Items[0]);
        return sendResponse(200, { status: "success", message: "Event retrived successfully", event: response })
    } catch (error) {
        return sendErrorResponse(error);
    }
}