import * as z from "zod";

export const listUserRegistrationsDto = z.object({
    userId: z.string({
        error: (iss) =>
            iss.input === undefined
                ? "userId is required"
                : "userId should be a string",
    })
});
