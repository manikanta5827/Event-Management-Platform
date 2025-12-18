import sendErrorResponse from "../../shared/utils/failure-response.util";
import logger from "../../shared/utils/logger.util";
logger.appendKeys({ serviceName: "createEventService" });
import sendResponse from "../../shared/utils/success-response.util";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { createEventDto } from "../dto/create-event.dto";
import { createNewEvent } from "../repository/ddb.repository";
import generateRandomUUID from "../helper/uuid-generator.helper";

export const createNewEventHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        logger.info("create event handler triggered");
        logger.info(JSON.stringify(event));
        let body = event ? JSON.parse(event.body as string) : {};
        const requestPayload = createEventDto.safeParse(body);

        if (!requestPayload.success) {
            return sendResponse(400, { status: "error", message: requestPayload.error?.issues[0].message })
        }
        logger.info(`data :: ${JSON.stringify(requestPayload.data)}`);
        const { eventName, organiserId, organiserName, placeOfVenue, timeOfVenue } = requestPayload.data;
        const eventId = generateRandomUUID();
        const eventRecord = await createNewEvent(eventId, eventName, organiserId, organiserName, placeOfVenue, timeOfVenue);
        logger.info(`output :: ${eventRecord}`);

        return sendResponse(201, { status: "success", message: "Event created successfully", event_id: eventId })
    } catch (error) {
        return sendErrorResponse(error);
    }
}