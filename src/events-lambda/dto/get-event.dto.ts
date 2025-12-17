import * as z from "zod";

export const geteEventDto = z.object({
    eventId: z.string({
        error: (iss) =>
            iss.input === undefined
                ? "eventId is required."
                : "eventId should be a string.",
    })
});
