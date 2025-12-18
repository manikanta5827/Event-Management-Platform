export enum EVENT_STATUS {
    PUBLISHED = "PUBLISHED",
    CANCELLED = "CACNCELLED"
}

export enum TYPE {
    EVENT = "EVENT",
    REGISTRATION = "REGISTRATION",
    MATERIAL = "MATERIAL"
}

export type getEventResponseType = {
    event_id: string,
    event_name: string,
    organiser_id: string,
    organiser_name: string,
    event_status: EVENT_STATUS,
    created_at: string,
    updated_at: string,
    place_of_venue: string,
    time_of_venue: string
}