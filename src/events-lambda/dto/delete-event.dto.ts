import * as z from "zod";

export const deleteEventDto = z.object({
    eventId: z.string({
        error: (iss) =>
            iss.input === undefined
                ? "eventId is required."
                : "eventId should be a string.",
    }),
    organiserId: z.string({
        error: (iss) =>
            iss.input === undefined
                ? "organiserId is required."
                : "organiserId should be a string.",
    }),
});