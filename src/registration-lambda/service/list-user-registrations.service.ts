import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import baseLogger from "../../shared/utils/logger.util";
import sendResponse from "../../shared/utils/success-response.util";
import { listUserRegistrationsDto } from "../dto/list-user-registrations.dto";
import * as ddb from "../../shared/aws/dynamodb/repository/events-management-table.repository";
import { registrationRecordType } from "../types/registration-record.types";
import { formatRegistrationRecord } from "../helper/format-registration-record.helper";
const logger = baseLogger.createChild({
    serviceName: "list-event-attendees-service"
});

export const listUserRegistrationsHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        logger.info('list user registration is triggered');
        // validate path params
        const pathParameters = event.pathParameters ?? {};

        const requestPayload = listUserRegistrationsDto.safeParse(pathParameters);
        if (!requestPayload.success) {
            return sendResponse(400, { status: "error", message: requestPayload.error?.issues[0].message })
        }

        const { userId } = requestPayload.data;

        // get all events of userId
        const { Items } = await ddb.queryEventByAttendeeId(userId);

        if (!Items || Items.length === 0) {
            return sendResponse(200, { status: "success", message: "User didn't join in any events" })
        }

        let registrations: registrationRecordType[] = [];
        Items.map(Item => {
            registrations.push(formatRegistrationRecord(Item))
        })
        return sendResponse(200, { status: "success", message: "All user registrations are fetched successfully", registrations });
    } catch (error) {
        return sendErrorResponse(error);
    }
}