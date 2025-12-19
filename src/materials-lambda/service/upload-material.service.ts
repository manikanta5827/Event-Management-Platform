import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import baseLogger from "../../shared/utils/logger.util";
import sendResponse from "../../shared/utils/success-response.util";
import { uploadMaterialDto } from "../dto/upload-material.dto";
import { authTokenPayload } from "../../shared/types/auth-token-payload.types";
import { USER_TYPE, EVENT_STATUS } from "../../shared/types/ddb-global-statics.types";
import * as ddb from "../../shared/aws/dynamodb/repository/ddb.repository";
import { generateUrl } from "../helper/presigned-url-generator.helper";
import generateRandomUUID from "../../events-lambda/helper/uuid-generator.helper";

const logger = baseLogger.createChild({
    serviceName: "upload-material-service"
})

export const uploadMaterialHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        logger.info("upload material service is triggered");
        // validate path params
        const pathParameters = event.pathParameters ?? {};

        const requestPayload = uploadMaterialDto.safeParse(pathParameters);
        if (!requestPayload.success) {
            return sendResponse(400, { status: "error", message: requestPayload.error?.issues[0].message })
        }

        const { eventId } = requestPayload.data;

        // fetching user data from authorizer lambda
        const { userId: _organiserId, userName: _organiserName, userType } = event.requestContext.authorizer as authTokenPayload;

        // check if user is Attendee or not
        if (userType != USER_TYPE.ORGANISER) {
            return sendResponse(403, { status: "error", message: `only ${USER_TYPE.ORGANISER} can use this API` })
        }

        // get the event using event id
        const { Items } = await ddb.queryEventByEventIdAndOrganiser(eventId);

        // if not present then send 404 error
        if (!Items || Items.length == 0) {
            return sendResponse(404, { status: "error", message: "Event not found" })
        }
        logger.info(`Item :: ${JSON.stringify(Items[0])}`);

        const eventRecord = Items[0];
        // check if event is active or not
        if (eventRecord.eventStatus === EVENT_STATUS.CANCELLED) {
            return sendResponse(200, { status: "success", message: "Event is cancelled can't upload materials"});
        }

        // TODO :: uncomment this when userId is constant
        // check if the events organiser and the current organiser are same
        // if(eventRecord.organiserId != organiserId) {
        //     return sendResponse(403, { status: "error", message: "Event's organiser and current organiser are different"});
        // }

        // generate pre signed urls
        const materialId = generateRandomUUID();
        const url = await generateUrl(eventId, materialId);
        return sendResponse(200, { status: "success", message: "pre signed url generated", url: url });
    } catch (error) {
        return sendErrorResponse(error);
    }
}