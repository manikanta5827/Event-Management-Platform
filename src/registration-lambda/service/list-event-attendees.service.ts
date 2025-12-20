import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import baseLogger from "../../shared/utils/logger.util";
import sendResponse from "../../shared/utils/success-response.util";
import { listEventAttendeesDto } from "../dto/list-event-attendees.dto";
import * as ddb from "../../shared/aws/dynamodb/repository/events-management-table.repository";
import { registrationRecordType } from "../types/registration-record.types";
import { formatRegistrationRecord } from "../helper/format-registration-record.helper";
const logger = baseLogger.createChild({
    serviceName: "list-event-attendees-service"
});

export const listEventAttendeesHandler = async(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> =>{
    try {
        logger.info("list event attendees service triggered");
        // validate path params
        const pathParameters = event.pathParameters ?? {};

        const requestPayload = listEventAttendeesDto.safeParse(pathParameters);
        if (!requestPayload.success) {
            return sendResponse(400, { status: "error", message: requestPayload.error?.issues[0].message })
        }

        const { eventId } = requestPayload.data;

        const { Items } = await ddb.queryEventByEventIdAndAttendee(eventId);

        if (!Items || Items.length == 0) {
            return sendResponse(200, { status: "error", message: "No Attendees registered for event" })
        }
        logger.info(`Item :: ${JSON.stringify(Items)}`);

        let registrations: registrationRecordType[] = [];
        Items.map(Item=>{
            registrations.push(formatRegistrationRecord(Item))
        })

        return sendResponse(200 , {status: "success", message: "All the attendees are listed successfully", events: registrations});
    } catch (error) {
        return sendErrorResponse(error);
    }
}