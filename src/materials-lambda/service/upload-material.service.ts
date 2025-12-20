import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import baseLogger from "../../shared/utils/logger.util";
import sendResponse from "../../shared/utils/success-response.util";
import { uploadMaterialPathParamsDto, uploadMaterialQueryParamsDto } from "../dto/upload-material.dto";
import { authTokenPayload } from "../../shared/types/auth-token-payload.types";
import { USER_TYPE, EVENT_STATUS } from "../../shared/types/ddb-global-statics.types";
import * as ddb from "../../shared/aws/dynamodb/repository/events-management-table.repository";
import { uploadPreSignedUrlGenerator } from "../helper/upload-presigned-url-generator.helper";

const logger = baseLogger.createChild({
    serviceName: "upload-material-service"
})

export const uploadMaterialHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        logger.info("upload material service is triggered");
        // validate path params
        const pathParameters = event.pathParameters ?? {};
        const queryParamters = event.queryStringParameters ?? {};

        const pathParamsPayload = uploadMaterialPathParamsDto.safeParse(pathParameters);
        if (!pathParamsPayload.success) {
            return sendResponse(400, { status: "error", message: pathParamsPayload.error?.issues[0].message })
        }

        // validate query params
        const queryParamsPayload = uploadMaterialQueryParamsDto.safeParse(queryParamters);
        if (!queryParamsPayload.success) {
            return sendResponse(400, { status: "error", message: queryParamsPayload.error?.issues[0].message })
        }

        const { eventId } = pathParamsPayload.data;
        let { fileName } = queryParamsPayload.data;

        if(fileName.length < 2) {
            return sendResponse(400, {status: "error", message: "fileName length should be minimum of 2 characters"});
        }
        // remove spaces in fileName
        fileName = fileName.split(' ').join('_')

        // fetching user data from authorizer lambda
        const { userId: _organiserId, userName: organiserName, userType } = event.requestContext.authorizer as authTokenPayload;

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
        if (eventRecord.eventStatus != EVENT_STATUS.PUBLISHED) {
            return sendResponse(200, { status: "success", message: `Event is ${eventRecord.eventStatus} can't upload materials` });
        }

        // TODO :: uncomment this when userId is constant
        // check if the events organiser and the current organiser are same
        // if(eventRecord.organiserId != organiserId) {
        //     return sendResponse(403, { status: "error", message: "Event's organiser and current organiser are different"});
        // }

        // uploading meta data will be handled by s3 trigger

        const materialId = `${Date.now()}_${fileName}`;
        const objectPath = `events/EVENTID#${eventId}/materials/MATERIALID#${materialId}`;

        const response = await ddb.createMetadataObject(eventId, materialId, objectPath, organiserName);
        logger.info(`${JSON.stringify(response)}`);

        // generating pre signed url
        const res = await uploadPreSignedUrlGenerator(objectPath);
        return sendResponse(200, { status: "success", message: "pre signed url generated", res: res });
    } catch (error) {
        return sendErrorResponse(error);
    }
}