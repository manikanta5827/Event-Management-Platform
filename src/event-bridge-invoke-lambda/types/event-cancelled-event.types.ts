

export type eventCancelledEventType = {
    eventId: string,
    eventName: string,
    attendees: { attendeeId: string, attendeeName: string, attendeeEmail: string }[]
}