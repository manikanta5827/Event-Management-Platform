import * as z from "zod";

export const uploadMaterialPathParamsDto = z.object({
    eventId: z.string({
        error: (iss) =>
            iss.input === undefined
                ? "eventId is required"
                : "eventId should be a string",
    })
});

export const uploadMaterialQueryParamsDto = z.object({
    fileName: z.string({
        error: (iss) =>
            iss.input === undefined
                ? "fileName is required"
                : "fileName should be a string",
    })
});

