import { registrationCreatedEvent } from "./service/registration-created-event.service";
import { EVENT_BRIDGE_SOURCE, EVENT_BRIDGE_DETAIL_TYPE } from "../shared/types/event-bridge-global-statics.types";

type Handler = (event: any) => Promise<void>;
export const handlers: Record<string, Handler> = {
    [`${EVENT_BRIDGE_SOURCE.EVENT_MANAGEMENT_REGISTRATIONS}+${EVENT_BRIDGE_DETAIL_TYPE.REGISTRATION_CREATED}`]: registrationCreatedEvent
};