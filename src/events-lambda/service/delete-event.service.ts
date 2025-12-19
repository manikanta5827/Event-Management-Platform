import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import baseLogger from "../../shared/utils/logger.util";
import { deleteEventDto } from "../dto/delete-event.dto";
import sendResponse from "../../shared/utils/success-response.util";
import * as ddb from "../../shared/aws/dynamodb/repository/ddb.repository";
import { authTokenPayload } from "../../shared/types/auth-token-payload.types";
import { USER_TYPE } from "../../shared/types/ddb-global-statics.types";

const logger = baseLogger.createChild({
    serviceName: "deleteEventService"
})

export const deleteEventHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        logger.info("Delete event handler triggered");

        // validate queryParams
        let pathParameters = event.pathParameters ?? {};

        const requestPayload = deleteEventDto.safeParse(pathParameters);
        if (!requestPayload.success) {
            return sendResponse(400, { status: "error", message: requestPayload.error?.issues[0].message })
        }

        const { eventId } = requestPayload.data;

        // fetching user data from authorizer lambda
        const { userId: organiserId, userName: _organiserName, userType } = event.requestContext.authorizer as authTokenPayload;

        // check if user is organiser or not
        if (userType != USER_TYPE.ORGANISER) {
            return sendResponse(403, { status: "error", message: `only ${USER_TYPE.ORGANISER} can use this API` })
        }

        // check if event exist with that eventId and organiserId
        const record = await ddb.getEventByEventIdOrganiserId(eventId, organiserId);

        if (!record.Item) {
            return sendResponse(404, { status: "error", message: "Event not found" });
        }

        // delete the event
        const response = await ddb.deleteEvent(eventId, organiserId);
        logger.info(`${JSON.stringify(response)}`);
        
        return sendResponse(200, { status: "success", message: "Event deleted successfully" });
    } catch (error) {
        return sendErrorResponse(error);
    }
}