import { PutEventsCommand } from "@aws-sdk/client-eventbridge";
import { eventBridgeClient } from "../config/event-bridge.client";
import { putEventType } from "../types/put-event.types";
import baseLogger from "../../../utils/logger.util";
const logger = baseLogger.createChild({
    serviceName: "put-event-helper"
})

export const putNewEvent = async (event: putEventType) => {
    try {
        logger.info(`event :: ${event}`);

        await eventBridgeClient.send(new PutEventsCommand({ Entries: [event] }));

        logger.info(`Event is published successfully`);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Something went wrong";
        logger.error(errorMessage);
    }
}
