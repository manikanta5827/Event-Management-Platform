import { EVENT_STATUS } from "../../shared/types/ddb-global-statics.types"

export type getEventResponseType = {
    eventId: string,
    eventName: string,
    organiserId: string,
    organiserName: string,
    eventStatus: EVENT_STATUS,
    createdAt: string,
    updatedAt: string,
    placeOfVenue: string,
    timeOfVenue: string
}