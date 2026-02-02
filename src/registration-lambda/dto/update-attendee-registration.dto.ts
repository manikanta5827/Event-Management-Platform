import * as z from "zod";
import { APPROVAL_STATUS } from "../../shared/types/ddb-global-statics.types";

export const updateAttendeeRegistrationQueryParamsDto = z.object({
    approvalStatus: z.enum([APPROVAL_STATUS.ACCEPTED, APPROVAL_STATUS.REJECTED], {
        error: (iss) =>
            iss.input === undefined
                ? "approvalStatus is required"
                : `approvalStatus should be ${APPROVAL_STATUS.ACCEPTED} / ${APPROVAL_STATUS.REJECTED}`,
    }),
});

export const updateAttendeeRegistrationPathParamsDto = z.object({
    eventId: z.string({
        error: (iss) =>
            iss.input === undefined
                ? "eventId is required"
                : "eventId should be a string",
    }),
    userId: z.string({
        error: (iss) =>
            iss.input === undefined
                ? "userId is required"
                : "userId should be a string",
    })
});
