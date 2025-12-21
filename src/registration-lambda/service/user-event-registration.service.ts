import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import baseLogger from "../../shared/utils/logger.util";
import sendResponse from "../../shared/utils/success-response.util";
import { userEventRegistrationDto } from "../dto/user-event-registration.dto";
import * as ddb from "../../shared/aws/dynamodb/repository/events-management-table.repository";
import { EVENT_STATUS, USER_TYPE } from "../../shared/types/ddb-global-statics.types";
import { authTokenPayload } from "../../shared/types/auth-token-payload.types";
import { formatRegistrationRecord } from "../helper/format-registration-record.helper";
import { formatEventRecord } from "../../events-lambda/helper/format-event-record.helper";
import { putNewEvent } from "../../shared/aws/event-bridge/helper/put-event.helper";
import { EVENT_BRIDGE_SOURCE, EVENT_BRIDGE_DETAIL_TYPE } from "../../shared/types/event-bridge-global-statics.types";

const logger = baseLogger.createChild({
    serviceName: "register-for-event-service"
})

const EVENT_BUS_NAME = process.env.EVENT_BUS_NAME;
if (!EVENT_BUS_NAME) {
    logger.error("EVENT_BUS_NAME is not passed in env");
    throw new Error("EVENT_BUS_NAME is not passed in env");
}

export const userEventRegistrationHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        logger.info('register for event triggered successfully');
        // validate path params
        const pathParameters = event.pathParameters ?? {};

        const requestPayload = userEventRegistrationDto.safeParse(pathParameters);
        if (!requestPayload.success) {
            return sendResponse(400, { status: "error", message: requestPayload.error?.issues[0].message })
        }

        const { eventId } = requestPayload.data;

        // get the event using event id
        const { Items } = await ddb.queryEventByEventIdAndOrganiser(eventId);

        // if not present then send 404 error
        if (!Items || Items.length == 0) {
            return sendResponse(404, { status: "error", message: "Event not found" })
        }
        logger.info(`Item :: ${JSON.stringify(Items[0])}`);

        const eventRecord = Items[0];
        // check if event is active or not
        if (eventRecord.eventStatus != EVENT_STATUS.PUBLISHED) {
            return sendResponse(200, { status: "success", message: `Event is ${eventRecord.eventStatus} , can't register for the event`, event: formatEventRecord(eventRecord) });
        }

        // fetching user data from authorizer lambda
        const { userId: attendeeId, userName: attendeeName, userType, email: attendeeEmail } = event.requestContext.authorizer as authTokenPayload;

        // check if user is Attendee or not
        if (userType != USER_TYPE.ATTENDEE) {
            return sendResponse(403, { status: "error", message: `only ${USER_TYPE.ATTENDEE} can use this API` })
        }

        // check if user is already attend to the event
        const { Item } = await ddb.getEventByEventIdAttendeeId(eventId, attendeeId);

        if (Item) {
            return sendResponse(200, { status: "error", message: "Already registered to a event", event: formatRegistrationRecord(Item) });
        }

        // Join the user for the event
        // creating entry in db
        logger.info('creating entry in db');
        await ddb.createRegistrationForUser(eventId, attendeeId, attendeeName, eventRecord.organiserName, attendeeEmail);

        // send registration success notification to attendee
        const eventBridgeEvent = {
            Source: EVENT_BRIDGE_SOURCE.EVENT_MANAGEMENT_REGISTRATIONS,
            DetailType: EVENT_BRIDGE_DETAIL_TYPE.REGISTRATION_CREATED,
            EventBusName: EVENT_BUS_NAME,
            Detail: JSON.stringify({
                eventId: eventId,
                eventName: eventRecord.eventName,
                attendeeId: attendeeId,
                attendeeName: attendeeName,
                attendeeEmail: attendeeEmail,
                organiserEmail: eventRecord.organiserEmail,
                placeOfVenue: eventRecord.placeOfVenue,
                timeOfVenue: eventRecord.timeOfVenue
            })
        };
        logger.info(`event bridge event :: ${eventBridgeEvent}`)
        await putNewEvent(eventBridgeEvent);

        // format the response
        // let response = await ddb.getEventByEventIdAttendeeId(eventId, attendeeId);

        // const formattedData = formatRegistrationRecord(response.Item);
        return sendResponse(201, { status: "success", message: "registration for the event is successful" });
    } catch (error) {
        return sendErrorResponse(error);
    }
}