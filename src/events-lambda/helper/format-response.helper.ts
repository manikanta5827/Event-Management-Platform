import { getEventResponseType } from "../types/format-response.types"

export const formatResponse =(response: Record<string, any>): getEventResponseType =>{
    return {
        event_id: response.PK.split('#')[1],
        event_name: response.eventName,
        organiser_id: response.SK.split('#')[1],
        organiser_name: response.organiserName,
        event_status: response.status,
        created_at: response.createdAt,
        updated_at: response.updatedAt,
        place_of_venue: response.placeOfVenue,
        time_of_venue: response.timeOfVenue
    }
}