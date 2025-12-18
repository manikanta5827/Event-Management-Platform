import * as z from "zod";

export const createEventDto = z.object({
    eventName: z.string({
        error: (iss) =>
            iss.input === undefined
                ? "eventName is required"
                : "eventName should be a string",
    }),
    organiserId: z.string({
        error: (iss) =>
            iss.input === undefined
                ? "organiserId is required"
                : "organiserId should be a string",
    }),
    organiserName: z.string({
        error: (iss) =>
            iss.input === undefined
                ? "organiserName is required"
                : "organiserName should be a string",
    }),
    placeOfVenue: z.string({
        error: (iss) =>
            iss.input === undefined
                ? "placeOfVenue is required"
                : "placeOfVenue should be a string"
    }),
    timeOfVenue: z.iso.datetime({
        error: (iss) =>
            iss.input === undefined
                ? "timeOfVenue is required"
                : "timeOfVenue should be in DateTime format"
    })
});
