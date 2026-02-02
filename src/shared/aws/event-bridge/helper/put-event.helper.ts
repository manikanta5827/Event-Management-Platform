import { PutEventsCommand } from "@aws-sdk/client-eventbridge";
import { eventBridgeClient } from "../config/event-bridge.client";
import { putEventType } from "../types/put-event.types";

export const putNewEvent = async (event: putEventType) => {
    try {
        console.log(`event :: ${event}`);

        await eventBridgeClient.send(new PutEventsCommand({ Entries: [event] }));

        console.log(`Event is published successfully`);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Something went wrong";
        console.error(errorMessage);
    }
}
