import * as z from "zod";
import { EVENT_STATUS } from "../../shared/types/ddb-global-statics.types";

export const getAllEventsByStatusDto = z.object({
    status: z.enum([EVENT_STATUS.PUBLISHED, EVENT_STATUS.CANCELLED],{
        error: (iss) =>
            iss.input === undefined
                ? "status is required"
                : `status should be ${EVENT_STATUS.PUBLISHED} / ${EVENT_STATUS.CANCELLED}`,
    })
});
