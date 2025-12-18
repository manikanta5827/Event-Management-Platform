import * as z from "zod";

export const userLoginDto = z.object({
    userType: z.enum(["ORGANISER", "ATTENDEE"], {
        error: (iss) =>
            iss.input === undefined
                ? "userType is required"
                : "userType should be ORGANISER / ATTENDEE",
    }),
    userName: z.string({
        error: (iss) =>
            iss.input === undefined
                ? "userName is required"
                : "userName should be a string",
    })
});
