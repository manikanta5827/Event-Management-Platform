import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import baseLogger from "../../shared/utils/logger.util";
import sendResponse from "../../shared/utils/success-response.util";
import { updateAttendeeRegistrationQueryParamsDto, updateAttendeeRegistrationPathParamsDto } from "../dto/update-attendee-registration.dto";
import { authTokenPayload } from "../../shared/types/auth-token-payload.types";
import { EVENT_STATUS, USER_TYPE } from "../../shared/types/ddb-global-statics.types";
import * as ddb from "../../shared/aws/dynamodb/repository/ddb.repository";

const logger = baseLogger.createChild({
    serviceName: "update-event-registration-service"
});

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
        const { userId: _organiserId, userName: _organiserName, userType } = event.requestContext.authorizer as authTokenPayload;

        // check if user is Attendee or not
        if (userType != USER_TYPE.ORGANISER) {
            return sendResponse(403, { status: "error", message: `only ${USER_TYPE.ORGANISER} can use this API` })
        }

        // check if event exist or not
        const { Items } = await ddb.queryEventByEventIdAndOrganiser(eventId);

        if (!Items || Items.length == 0) {
            return sendResponse(404, { status: "error", message: "Event not found" })
        }
        logger.info(`Item :: ${JSON.stringify(Items[0])}`);

        // check if event status is cancelled
        if (Items[0].eventStatus === EVENT_STATUS.CANCELLED) {
            return sendResponse(400, { status: "error", message: "Event is cancelled , can't updated the approval status of User" });
        }

        // check if event is expired
        if (Items[0].eventStatus === EVENT_STATUS.EXPIRED) {
            return sendResponse(400, { status: "error", message: "Event is expired , can't updated the approval status of User" });
        }

        // check if the event organiser and this triggered person are same
        // TODO :: Uncomment this when UserId is constant
        // if (Items[0].organiserId != organiserId) {
        //     return sendResponse(401, { status: "error", message: "Event organiser and triggered organiser are different, can't update the approval status" });
        // }

        // update the status using eventId and attendeeId
        const data = await ddb.updateAttendeeRegistrationStatus(eventId, userId, approvalStatus);
        logger.info(`${JSON.stringify(data)}`);

        return sendResponse(200, { status: 'success', message: "Event registration status is updated successfully" });
    } catch (error) {
        return sendErrorResponse(error);
    }
}