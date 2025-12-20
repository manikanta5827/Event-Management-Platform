import { APIGatewayProxyResult } from "aws-lambda";
import baseLogger from "../shared/utils/logger.util";
import * as ddb from "../shared/aws/dynamodb/repository/events-management-table.repository";
import sendErrorResponse from "../shared/utils/failure-response.util";
import sendResponse from "../shared/utils/success-response.util";

const logger = baseLogger.createChild({
    serviceName: "s3-lambda-invoker"
});

/* 
s3 will trigger the lambda with uploaded file details
*/
export const handler = async (event: any): Promise<APIGatewayProxyResult> => {
    try {
        logger.info("s3 lambda invoker triggered");
        const { requestParameters, s3 } = event.Records[0];

        const sourceIPAddress = requestParameters.sourceIPAddress;
        const fileSize = s3.object.size;
        const rawFileName = s3.object.key;

        if (!rawFileName) {
            throw new Error(`fileName is empty :: ${rawFileName}`);
        }

        const fileName = decodeURIComponent(rawFileName);

        if (!fileName.includes("EVENTID#") || !fileName.includes("MATERIALID#")) {
            throw new Error(`Invalid S3 object key format :: ${fileName}`);
        }

        const eventId = fileName.split("EVENTID#")[1].split("/")[0];
        const materialId = fileName.split("MATERIALID#")[1];

        const response = await ddb.updateMetadataObject(eventId, materialId, fileSize, sourceIPAddress);
        logger.info(`output :: ${JSON.stringify(response)}`);
        return sendResponse(200, { status: "success", message: "s3 upload trigger done" });
    } catch (error: any) {
        logger.error(error.message);
        return sendErrorResponse(error);
    }
}