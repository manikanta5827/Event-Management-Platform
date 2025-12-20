import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import baseLogger from "../../shared/utils/logger.util";
import sendResponse from "../../shared/utils/success-response.util";
import { deleteMaterialDto } from "../dto/delete-material.dto";
import * as ddb from "../../shared/aws/dynamodb/repository/events-management-table.repository";
import { authTokenPayload } from "../../shared/types/auth-token-payload.types";
import { USER_TYPE } from "../../shared/types/ddb-global-statics.types";
import { deleteObject } from "../../shared/aws/s3/helper/delete-object.helper";

const logger = baseLogger.createChild({
    serviceName: "delete-material-service"
})

export const deleteMaterialHandler = async(event: APIGatewayProxyEvent):Promise<APIGatewayProxyResult> =>{
    try {
        logger.info("delete material service is triggered");
        // validate path params
        const pathParameters = event.pathParameters ?? {};

        const requestPayload = deleteMaterialDto.safeParse(pathParameters);
        if (!requestPayload.success) {
            return sendResponse(400, { status: "error", message: requestPayload.error?.issues[0].message })
        }

        const { eventId, materialId } = requestPayload.data;

        // fetching user data from authorizer lambda
        const { userId: organiserId, userName: organiserName, userType } = event.requestContext.authorizer as authTokenPayload;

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

        // check if the creator of event and current user are same
        if(eventRecord.organiserId != organiserId) {
            return sendResponse(403, {status: "error", message: "Only event creator can delete the material"});
        }

        // check material is there or not and delete it from db
        try {
            const response = await ddb.deleteMaterial(eventId, materialId);
            logger.info(`${JSON.stringify(response)}`);
        } catch (error: any) {
            logger.error(error.message);
        }

        // delete from s3
        await deleteObject(materialId);
        
        return sendResponse(200, {status: "success", message: "Material deleted successfully"});
    } catch (error) {
        return sendErrorResponse(error);
    }
}
