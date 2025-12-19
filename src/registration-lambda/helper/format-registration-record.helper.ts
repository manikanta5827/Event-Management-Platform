import { registrationRecordType } from "../types/registration-record.types"

export const formatRegistrationRecord = (response: Record<string, any>): registrationRecordType => {
    return {
        eventId: response.PK.split('#')[1],
        attendeeId: response.SK.split('#')[1],
        attendeeName: response.attendeeName,
        organiserName: response.organiserName,
        approvalStatus: response.approvalStatus,
        createdAt: response.createdAt,
        updatedAt: response.updatedAt
    }
}