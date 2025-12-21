import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import baseLogger from "../../shared/utils/logger.util";
import sendResponse from "../../shared/utils/success-response.util";
import { updateEventDto } from "../dto/update-event.dto";
import { authTokenPayload } from "../../shared/types/auth-token-payload.types";
import { EVENT_STATUS, USER_TYPE } from "../../shared/types/ddb-global-statics.types";
import * as ddb from '../../shared/aws/dynamodb/repository/events-management-table.repository';
import { EVENT_BRIDGE_DETAIL_TYPE, EVENT_BRIDGE_SOURCE } from "../../shared/types/event-bridge-global-statics.types";
import { putNewEvent } from "../../shared/aws/event-bridge/helper/put-event.helper";
import { registrationRecordType } from "../../registration-lambda/types/registration-record.types";
import { formatRegistrationRecord } from "../../registration-lambda/helper/format-registration-record.helper";
const logger = baseLogger.createChild({
    serviceName: "updateEventService"
})

const EVENT_BUS_NAME = process.env.EVENT_BUS_NAME;
if (!EVENT_BUS_NAME) {
    logger.error("EVENT_BUS_NAME is not passed in env");
    throw new Error("EVENT_BUS_NAME is not passed in env");
}

export const updateEventHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        logger.info("update event handler triggered");

        // validate body data
        let body = event ? JSON.parse(event.body as string) : {};
        const requestPayload = updateEventDto.safeParse(body);

        if (!requestPayload.success) {
            return sendResponse(400, { status: "error", message: requestPayload.error?.issues[0].message })
        }
        const { eventName, placeOfVenue, timeOfVenue, eventStatus } = requestPayload.data;

        // get eventId from path params
        let { eventId } = event.pathParameters ?? {};
        if (!eventId) return sendResponse(400, { status: "error", message: "eventId is required" });


        // fetching user data from authorizer lambda
        const { userId: organiserId, userName: _organiserName, userType } = event.requestContext.authorizer as authTokenPayload;

        // check if user is organiser or not
        if (userType != USER_TYPE.ORGANISER) {
            return sendResponse(403, { status: "error", message: `only ${USER_TYPE.ORGANISER} can use this API` })
        }

        // get the event using eventId
        const { Items } = await ddb.queryEventByEventIdAndOrganiser(eventId);

        if (!Items || Items.length === 0) {
            return sendResponse(404, { status: "error", message: "No Event found with the eventId" });
        }
        const eventRecord = Items[0];

        if (eventRecord.organiserId != organiserId) {
            return sendResponse(403, { status: "error", message: "Event organiser and current organiser are not matching" });
        }

        if (eventRecord.eventStatus === EVENT_STATUS.EXPIRED) {
            return sendResponse(400, { status: "error", message: `Event is ${eventRecord.eventStatus}, can't do update operation on it` })
        }

        // update event with new data
        const data = await ddb.updateEvent(eventId, organiserId, eventName, placeOfVenue, timeOfVenue, eventStatus);
        logger.info(`${JSON.stringify(data)}`);
        
        // send event cancelled status to all attendees
        if (data.Attributes?.eventStatus === EVENT_STATUS.CANCELLED) {
            logger.info("Sending event cancelled message")
            // fetch all the attendees
            const { Items } = await ddb.queryEventByEventIdAndAttendee(eventId);

            if (!Items || Items.length == 0) {
                return sendResponse(200, { status: "error", message: "No Attendees registered for event" })
            }
            logger.info(`Item :: ${JSON.stringify(Items)}`);

            // collect only id,name,email of attendees
            let attendeeDetails: { attendeeId: string, attendeeName: string, attendeeEmail: string }[] = [];
            Items.map(Item => {
                attendeeDetails.push({
                    attendeeId: Item.attendeeId,
                    attendeeName: Item.attendeeName,
                    attendeeEmail: Item.attendeeEmail
                })
            })

            const eventBridgeEvent = {
                Source: EVENT_BRIDGE_SOURCE.EVENT_MANAGEMENT_EVENTS,
                DetailType: EVENT_BRIDGE_DETAIL_TYPE.EVENT_CANCELLED,
                EventBusName: EVENT_BUS_NAME,
                Detail: JSON.stringify({
                    eventId: eventId,
                    eventName: eventRecord.eventName,
                    attendees: attendeeDetails
                })
            };
            logger.info(`event bridge event :: ${eventBridgeEvent}`)
            await putNewEvent(eventBridgeEvent);
        }

        return sendResponse(200, { status: "success", message: "Event updated successfully" });
    } catch (error) {
        return sendErrorResponse(error);
    }
}