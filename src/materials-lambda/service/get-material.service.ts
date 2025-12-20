import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import baseLogger from "../../shared/utils/logger.util";
import sendResponse from "../../shared/utils/success-response.util";
import { getMaterialDto } from "../dto/get-material.dto";
import * as ddb from "../../shared/aws/dynamodb/repository/events-management-table.repository";
import { downloadPreSignedUrlGenerator } from "../helper/download-presigned-url-generator.helper";

const logger = baseLogger.createChild({
    serviceName: "get-material-service"
})

export const getMaterialHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        logger.info("get material service triggered");
        // validate path params
        const pathParameters = event.pathParameters ?? {};

        const requestPayload = getMaterialDto.safeParse(pathParameters);
        if (!requestPayload.success) {
            return sendResponse(400, { status: "error", message: requestPayload.error?.issues[0].message })
        }

        const { eventId, materialId } = requestPayload.data;

        // query db to get the specific material using eventId and materialId
        const { Item } = await ddb.getMaterialByEventIdAndMaterialId(eventId, materialId);

        if (!Item) {
            return sendResponse(404, { status: "error", message: "Material not found for the event" });
        }

        // generate presigned url for the file
        const url = await downloadPreSignedUrlGenerator(Item.objectPath);
        logger.info('url :: ', url);
        return sendResponse(200, { status: "success", message: "Pre signed Url is generated to download the material", downloadUrl: url });
    } catch (error) {
        return sendErrorResponse(error);
    }
}