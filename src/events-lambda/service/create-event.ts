import logger from "../../shared/utils/logger"
import sendResponse from "../../shared/utils/response-constructor";
logger.appendKeys({serviceName: "createEventService"})

export const createEvent = async() => {
    try {
        logger.info("create event executed");
        return sendResponse(200, {status: "success", message: "event created successfully"})
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Something went wrong"
        logger.error(errorMessage);
        return sendResponse(500 , { status: "failed", message: errorMessage})
    }
}