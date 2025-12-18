import * as z from "zod";

export const getAllEventsDto = z.object({
    orgId: z.string({
        error: (iss) =>
            iss.input === undefined
                ? "orgId is required"
                : "orgId should be a string",
    })
});
