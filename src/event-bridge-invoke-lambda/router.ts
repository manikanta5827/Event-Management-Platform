import { EventBridgeEvent } from "aws-lambda";
import { handlers } from "./app";

export const handler = async (
    event: EventBridgeEvent<string, any>
) => {
    const source = event["source"];
    const detailType = event["detail-type"];

    const handlerFn = handlers[`${source}+${detailType}`];

    if (!handlerFn) {
        throw new Error(`No handler registered for event type: ${source}+${detailType}`);
    }

    await handlerFn(event.detail);
};
