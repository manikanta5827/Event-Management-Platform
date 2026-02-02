import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import sendResponse from "../../shared/utils/success-response.util";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import { getAllEventsDto } from "../dto/get-all-events.dto";
import * as ddb from "../../shared/aws/dynamodb/repository/events-management-table.repository";
import { formatEventRecord } from "../helper/format-event-record.helper";
import { eventRecordType } from "../types/event-record.types";

export const getAllEventsHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        console.log('get all events service triggered');
        // validate path params
        const pathParameters = event.pathParameters ?? {};

        const requestPayload = getAllEventsDto.safeParse(pathParameters);
        if (!requestPayload.success) {
            return sendResponse(400, { status: "error", message: requestPayload.error?.issues[0].message })
        }

        const { orgId } = requestPayload.data;
        const { Items } = await ddb.queryEventsByOrganiserId(orgId);
        console.log(`${JSON.stringify(Items)}`);

        if (!Items || Items.length === 0) {
            return sendResponse(200, { status: "success", message: "No Events exist for this orgId" })
        }

        let events: eventRecordType[] = [];
        Items.map(Item=>{
            events.push(formatEventRecord(Item))
        })
        return sendResponse(200, { status: "success", message: "All events of organisation are retrived", events });
    } catch (error) {
        return sendErrorResponse(error);
    }
}