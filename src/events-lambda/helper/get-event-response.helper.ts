import { getEventResponseType } from "../types/get-event-response.types"

export const formatGetEventResponse =(response: Record<string, any>): getEventResponseType =>{
    return {
        eventId: response.PK.split('#')[1],
        eventName: response.eventName,
        organiserId: response.SK.split('#')[1],
        organiserName: response.organiserName,
        eventStatus: response.status,
        createdAt: response.createdAt,
        updatedAt: response.updatedAt,
        placeOfVenue: response.placeOfVenue,
        timeOfVenue: response.timeOfVenue
    }
}