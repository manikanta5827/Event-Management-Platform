import * as z from "zod";
import { USER_TYPE } from "../../shared/types/ddb-global-statics.types";

export const createUserDto = z.object({
    userType: z.enum([USER_TYPE.ATTENDEE, USER_TYPE.ORGANISER], {
        error: (iss) =>
            iss.input === undefined
                ? "userType is required"
                : `userType should be ${USER_TYPE.ORGANISER} / ${USER_TYPE.ORGANISER}`,
    }),
    userName: z.string({
        error: (iss) =>
            iss.input === undefined
                ? "userName is required"
                : "userName should be a string",
    }),
    email: z.email({
        error: (iss) =>
            iss.input === undefined
                ? "email is required"
                : "email should be valid form",
    })
});
