
export enum EVENT_BRIDGE_SOURCE {
    EVENT_MANAGEMENT_REGISTRATIONS = "event-management.registrations",
    EVENT_MANAGEMENT_EVENTS = "event-management.events",
    EVENT_MANAGEMENT_ALL = "event-management.all",
    EVENT_MANAGEMENT_CRON_JOB = "cronjob"
}

export enum EVENT_BRIDGE_DETAIL_TYPE {
    REGISTRATION_CREATED = "RegistrationCreated",
    REGISTRATION_APPROVED = "RegistrationApproved",
    REGISTRATION_REJECTED = "RegistrationRejected",
    EVENT_CANCELLED = "EventCancelled",
    SERVER_BROKE = "ServerBroke",
    EVERY_DAY_9AM = "every-day-9am"
}