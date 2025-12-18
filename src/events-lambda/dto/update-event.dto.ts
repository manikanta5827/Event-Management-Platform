import * as z from "zod";

export const updateEventDto = z.object({
    eventName: z.string("eventName should be a string").optional(),
    placeOfVenue: z.string("placeOfVenue should be a string").optional(),
    timeOfVenue: z.iso.datetime("timeOfVenue should be in DateTime format").optional(),
    organiserName: z.string("organiserName should be a string").optional(),
    eventStatus: z.string("eventStatus should be a string").optional()
});
