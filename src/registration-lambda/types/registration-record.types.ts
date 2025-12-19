import { APPROVAL_STATUS } from "../../shared/types/ddb-global-statics.types"

export type registrationRecordType = {
    eventId: string,
    attendeeId: string,
    attendeeName: string,
    organiserName: string,
    approvalStatus: APPROVAL_STATUS,
    createdAt: string,
    updatedAt: string
}