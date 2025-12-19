import { APIGatewayProxyResult } from "aws-lambda";
import baseLogger from "../shared/utils/logger.util";
import * as ddb from "../shared/aws/dynamodb/repository/ddb.repository";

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
        const fileName = s3.object.key;
        const eventId = fileName.split("EVENTID#")[1].split("/")[0];
        const materialId = fileName.split("MATERIALID#")[1].split("_")[0];

        const response = await ddb.updateMetadataObject(eventId, materialId, fileSize, sourceIPAddress);
        logger.info(`${JSON.stringify(response)}`);
        return {
            statusCode: 200,
            body: "upload done"
        }
    } catch (error) {
        return {
            statusCode: 500,
            body: "Something went wrong"
        }
    }
}