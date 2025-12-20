import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import sendErrorResponse from "../../shared/utils/failure-response.util";
import baseLogger from "../../shared/utils/logger.util";
import sendResponse from "../../shared/utils/success-response.util";
import { listMaterialsDto } from "../dto/list-materials.dto";
import * as ddb from "../../shared/aws/dynamodb/repository/events-management-table.repository";
import { formatMaterialRecord } from "../helper/format-material-record.helper";
import { materialRecordType } from "../types/material-record.types";

const logger = baseLogger.createChild({
    serviceName: "list-materials-service"
})

export const listMaterialsHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        logger.info("list materials service triggered");
        // validate path params
        const pathParameters = event.pathParameters ?? {};

        const requestPayload = listMaterialsDto.safeParse(pathParameters);
        if (!requestPayload.success) {
            return sendResponse(400, { status: "error", message: requestPayload.error?.issues[0].message })
        }

        const { eventId } = requestPayload.data;

        // fetch all materials from db using eventId
        const { Items } = await ddb.queryMaterialsByEventId(eventId);

        // if not present then send 404 error
        if (!Items || Items.length == 0) {
            return sendResponse(404, { status: "error", message: "No Materials found for this event" })
        }
        logger.info(`Item :: ${JSON.stringify(Items)}`);
        let materials: materialRecordType[] = [];
        Items.map(Item => {
            materials.push(formatMaterialRecord(Item))
        })
        return sendResponse(200, { status: "success", message: "All materials listed successfully", materials: materials });
    } catch (error) {
        return sendErrorResponse(error);
    }
}
