import sendErrorResponse from "../../shared/utils/failure-response.util";
import baseLogger from "../../shared/utils/logger.util";
import sendResponse from "../../shared/utils/success-response.util";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { createEventDto } from "../dto/create-event.dto";
import * as ddb from "../../shared/aws/dynamodb/repository/events-management-table.repository";
import generateRandomUUID from "../helper/uuid-generator.helper";
import { authTokenPayload } from "../../shared/types/auth-token-payload.types";
import { USER_TYPE } from "../../shared/types/ddb-global-statics.types";

const logger = baseLogger.createChild({
    serviceName: "createEventService"
})

export const createNewEventHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        logger.info("create event handler triggered");

        // validate body data
        let body = event ? JSON.parse(event.body as string) : {};
        const requestPayload = createEventDto.safeParse(body);

        if (!requestPayload.success) {
            return sendResponse(400, { status: "error", message: requestPayload.error?.issues[0].message })
        }
        const { eventName, placeOfVenue, timeOfVenue } = requestPayload.data;

        // TODO :: validate timeOfVenue should be in future
        if(placeOfVenue.length < 2) {
            return sendResponse(400, { status: "error", message: "placeOfVenue should be min of 2 characters"});
        }

        // fetching user data from authorizer lambda
        const { userId: organiserId, userName: organiserName, userType , email: organiserEmail} = event.requestContext.authorizer as authTokenPayload;

        // check if user is organiser or not
        if (userType != USER_TYPE.ORGANISER) {
            return sendResponse(403, { status: "error", message: `only ${USER_TYPE.ORGANISER} can use this API` })
        }

        // check if already event exist or not in combination of [ organiserId, eventName ]
        // using GSI1_Table
        const { Items } = await ddb.queryEventByOrganiserIdEventName(organiserId, eventName);
        logger.info(`${JSON.stringify(Items)}`);

        if (Items && Items.length > 0) {
            return sendResponse(409, { status: "error", message: "Event already exist with same event name" })
        }

        // generate uuid for event id
        const eventId = generateRandomUUID();

        // create event
        const eventRecord = await ddb.createEvent(eventId, eventName, organiserId, organiserName, placeOfVenue, timeOfVenue, organiserEmail);
        logger.info(`${JSON.stringify(eventRecord)}`);

        return sendResponse(201, { status: "success", message: "Event created successfully", eventId : eventId })
    } catch (error) {
        return sendErrorResponse(error);
    }
}