import { registrationCreatedEvent } from "./service/registration-created-event.service";
import { EVENT_BRIDGE_SOURCE, EVENT_BRIDGE_DETAIL_TYPE } from "../shared/types/event-bridge-global-statics.types";
import { registrationApprovalStatusEvent } from "./service/registration-approval-status-event.service";
import { eventCancelledEvent } from "./service/event-cancelled-event.service";
import { serverBrokeEvent } from "./service/server-broke-event.service";
import { everyDayCronJob } from "./cron-jobs/every-day-9am-cron";

type Handler = (event: any) => Promise<void>;
export const handlers: Record<string, Handler> = {
    [`${EVENT_BRIDGE_SOURCE.EVENT_MANAGEMENT_REGISTRATIONS}+${EVENT_BRIDGE_DETAIL_TYPE.REGISTRATION_CREATED}`]: registrationCreatedEvent,
    [`${EVENT_BRIDGE_SOURCE.EVENT_MANAGEMENT_REGISTRATIONS}+${EVENT_BRIDGE_DETAIL_TYPE.REGISTRATION_APPROVED}`]: registrationApprovalStatusEvent,
    [`${EVENT_BRIDGE_SOURCE.EVENT_MANAGEMENT_REGISTRATIONS}+${EVENT_BRIDGE_DETAIL_TYPE.REGISTRATION_REJECTED}`]: registrationApprovalStatusEvent,
    [`${EVENT_BRIDGE_SOURCE.EVENT_MANAGEMENT_EVENTS}+${EVENT_BRIDGE_DETAIL_TYPE.EVENT_CANCELLED}`] : eventCancelledEvent,
    [`${EVENT_BRIDGE_SOURCE.EVENT_MANAGEMENT_ALL}+${EVENT_BRIDGE_DETAIL_TYPE.SERVER_BROKE}`] : serverBrokeEvent,
    [`${EVENT_BRIDGE_SOURCE.EVENT_MANAGEMENT_CRON_JOB}+${EVENT_BRIDGE_DETAIL_TYPE.EVERY_DAY_9AM}`] : everyDayCronJob,
};