import { EVENT_BRIDGE_DETAIL_TYPE, EVENT_BRIDGE_SOURCE } from '../types/event-bridge-global-statics.types';
import { putNewEvent } from '../aws/event-bridge/helper/put-event.helper';
import baseLogger from './logger.util';
const logger = baseLogger.createChild({
    serviceName: "failureResponseUtil"
})

const EVENT_BUS_NAME = process.env.EVENT_BUS_NAME;
if (!EVENT_BUS_NAME) {
    logger.error("EVENT_BUS_NAME is not passed in env");
    throw new Error("EVENT_BUS_NAME is not passed in env");
}


const sendErrorResponse = async (err: any) => {
    const errorMessage = err instanceof Error ? err.message : "Something went wrong";
    logger.warn(errorMessage);

    // send server stopped due to error notification
    const eventBridgeEvent = {
        Source: EVENT_BRIDGE_SOURCE.EVENT_MANAGEMENT_ALL,
        DetailType: EVENT_BRIDGE_DETAIL_TYPE.SERVER_BROKE,
        EventBusName: EVENT_BUS_NAME,
        Detail: JSON.stringify({
            errorMessage: errorMessage
        })
    };
    logger.info(`event bridge event :: ${eventBridgeEvent}`)
    await putNewEvent(eventBridgeEvent);

    return {
        statusCode: 500,
        body: JSON.stringify({
            status: "failed",
            message: errorMessage
        }),
    };
}

export default sendErrorResponse;