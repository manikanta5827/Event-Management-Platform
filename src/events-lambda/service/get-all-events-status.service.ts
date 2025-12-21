import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import sendResponse from "../../shared/utils/success-response.util";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import baseLogger from "../../shared/utils/logger.util";
import { getAllEventsByStatusDto } from "../dto/get-all-events-status.dto";
import * as ddb from '../../shared/aws/dynamodb/repository/events-management-table.repository';
import { eventRecordType } from "../types/event-record.types";
import { formatEventRecord } from "../helper/format-event-record.helper";

const logger = baseLogger.createChild({
    serviceName: "get-all-events-by-status-service"
})

export const getAllEventsByStatusHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        logger.info('get all events by status service triggered');
        // validate path params
        const queryParameters = event.queryStringParameters ?? {};

        const requestPayload = getAllEventsByStatusDto.safeParse(queryParameters);
        if (!requestPayload.success) {
            return sendResponse(400, { status: "error", message: requestPayload.error?.issues[0].message })
        }

        const { status } = requestPayload.data;

        // using GSI3_Table
        const { Items } = await ddb.queryEventsByStatus(status);

        if(!Items || Items.length ===0) {
            return sendResponse(200, { status: "success", message: "No Events exist for this status" });
        }

        let events: eventRecordType[] = [];
        Items.map(Item=>{
            events.push(formatEventRecord(Item))
        })
        return sendResponse(200, { status: "success", message: `All events are retrived for status ${status}`, events });
    } catch (error) {
        return sendErrorResponse(error);
    }
}