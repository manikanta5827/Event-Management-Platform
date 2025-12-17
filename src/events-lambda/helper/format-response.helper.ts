
export const formatResponse =(response: Record<string, any>): Record<string, any> =>{
    return {
        "event_id": response.PK.split('#')[1],
        "event_name": response.eventName,
        "organiser_id": response.SK.split('#')[1],
        "organiser_name": response.organiserName,
        "no_of_attendees": response.noOfAttendees,
        "status": response.status,
        "type": response.type,
        "created_at": response.createdAt,
        "updated_at": response.updatedAt
    }
}