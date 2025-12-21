import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import baseLogger from "../../shared/utils/logger.util";
import sendResponse from "../../shared/utils/success-response.util";
import { updateAttendeeRegistrationQueryParamsDto, updateAttendeeRegistrationPathParamsDto } from "../dto/update-attendee-registration.dto";
import { authTokenPayload } from "../../shared/types/auth-token-payload.types";
import { APPROVAL_STATUS, EVENT_STATUS, USER_TYPE } from "../../shared/types/ddb-global-statics.types";
import * as ddb from "../../shared/aws/dynamodb/repository/events-management-table.repository";
import { EVENT_BRIDGE_DETAIL_TYPE, EVENT_BRIDGE_SOURCE } from "../../shared/types/event-bridge-global-statics.types";
import { putNewEvent } from "../../shared/aws/event-bridge/helper/put-event.helper";
const logger = baseLogger.createChild({
    serviceName: "update-event-registration-service"
});

const EVENT_BUS_NAME = process.env.EVENT_BUS_NAME;
if (!EVENT_BUS_NAME) {
    logger.error("EVENT_BUS_NAME is not passed in env");
    throw new Error("EVENT_BUS_NAME is not passed in env");
}

export const updateAttendeeRegistrationHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        logger.info('update event registration service triggered');
        // validate query and path params
        const queryParameters = event.queryStringParameters ?? {};
        const pathParameters = event.pathParameters ?? {};

        const queryParamsrequestPayload = updateAttendeeRegistrationQueryParamsDto.safeParse(queryParameters);
        if (!queryParamsrequestPayload.success) {
            return sendResponse(400, { status: "error", message: queryParamsrequestPayload.error?.issues[0].message })
        }

        const pathParamsrequestPayload = updateAttendeeRegistrationPathParamsDto.safeParse(pathParameters);
        if (!pathParamsrequestPayload.success) {
            return sendResponse(400, { status: "error", message: pathParamsrequestPayload.error?.issues[0].message })
        }

        const { approvalStatus } = queryParamsrequestPayload.data;
        const { eventId, userId } = pathParamsrequestPayload.data;

        // fetching user data from authorizer lambda
        const { userId: organiserId, userName: _organiserName, userType, email: organiserEmail } = event.requestContext.authorizer as authTokenPayload;

        // check if user is Attendee or not
        if (userType != USER_TYPE.ORGANISER) {
            return sendResponse(403, { status: "error", message: `only ${USER_TYPE.ORGANISER} can use this API` })
        }

        // check if event exist or not
        const { Items } = await ddb.queryEventByEventIdAndOrganiser(eventId);

        if (!Items || Items.length == 0) {
            return sendResponse(404, { status: "error", message: "Event not found" })
        }
        const eventRecord = Items[0];
        logger.info(`Item :: ${JSON.stringify(eventRecord)}`);

        // check if event status is cancelled
        if (eventRecord.eventStatus != EVENT_STATUS.PUBLISHED) {
            return sendResponse(400, { status: "error", message: `Event is ${eventRecord.eventStatus} , can't updated the approval status of User` });
        }

        // check if the event organiser and this triggered person are same
        if (eventRecord.organiserId != organiserId) {
            return sendResponse(401, { status: "error", message: "Event organiser and triggered organiser are different, can't update the approval status" });
        }

        // update the status using eventId and attendeeId
        const data = await ddb.updateAttendeeRegistrationStatus(eventId, userId, approvalStatus);
        logger.info(`${JSON.stringify(data)}`);
        const Attributes = data.Attributes;

        // send registration success notification to attendee
        const eventBridgeEvent = {
            Source: EVENT_BRIDGE_SOURCE.EVENT_MANAGEMENT_REGISTRATIONS,
            DetailType: approvalStatus === APPROVAL_STATUS.ACCEPTED ?  EVENT_BRIDGE_DETAIL_TYPE.REGISTRATION_APPROVED : EVENT_BRIDGE_DETAIL_TYPE.REGISTRATION_REJECTED,
            EventBusName: EVENT_BUS_NAME,
            Detail: JSON.stringify({
                eventId: eventId,
                eventName: eventRecord.eventName,
                attendeeName: Attributes?.attendeeName,
                attendeeEmail: Attributes?.attendeeEmail,
                approvalStatus: approvalStatus
            })
        };
        logger.info(`event bridge event :: ${eventBridgeEvent}`)
        await putNewEvent(eventBridgeEvent);

        return sendResponse(200, { status: 'success', message: "Event registration status is updated successfully" });
    } catch (error) {
        return sendErrorResponse(error);
    }
}