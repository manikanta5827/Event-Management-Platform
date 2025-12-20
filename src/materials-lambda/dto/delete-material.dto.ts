import * as z from "zod";

export const deleteMaterialDto = z.object({
    eventId: z.string({
        error: (iss) =>
            iss.input === undefined
                ? "eventId is required"
                : "eventId should be a string",
    }),
    materialId: z.string({
        error: (iss) =>
            iss.input === undefined
                ? "materialId is required"
                : "materialId should be a string",
    })
});
