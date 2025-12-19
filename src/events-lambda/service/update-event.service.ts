import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import baseLogger from "../../shared/utils/logger.util";
import sendResponse from "../../shared/utils/success-response.util";
import { updateEventDto } from "../dto/update-event.dto";
import { authTokenPayload } from "../../shared/types/auth-token-payload.types";
import { USER_TYPE } from "../../shared/types/ddb-global-statics.types";
import * as ddb from '../../shared/aws/dynamodb/repository/ddb.repository';

const logger = baseLogger.createChild({
    serviceName: "updateEventService"
})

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

        // check if event is exist with the organiserId
        const record = await ddb.getEventByEventIdOrganiserId(eventId, organiserId);

        if (!record.Item) {
            return sendResponse(404, { status: "error", message: "Event not found" });
        }

        // update event with new data
        const data = await ddb.updateEvent(eventId, organiserId, eventName, placeOfVenue, timeOfVenue, eventStatus);
        logger.info(`${JSON.stringify(data)}`);

        return sendResponse(200, { status: "success", message: "Event updated successfully" });
    } catch (error) {
        return sendErrorResponse(error);
    }
}