import { eventRecordType } from "../types/event-record.types"

export const formatEventRecord = (response: Record<string, any>): eventRecordType => {
    return {
        eventId: response.PK?.split('#')[1],
        eventName: response.eventName,
        organiserId: response.organiserId,
        organiserName: response.organiserName,
        eventStatus: response.status,
        placeOfVenue: response.placeOfVenue,
        timeOfVenue: response.timeOfVenue,
        createdAt: response.createdAt,
        updatedAt: response.updatedAt,
    }
}