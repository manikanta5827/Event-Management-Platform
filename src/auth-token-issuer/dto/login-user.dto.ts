import * as z from "zod";

export const loginUserDto = z.object({
    email: z.email({
        error: (iss) =>
            iss.input === undefined
                ? "email is required"
                : "email should be valid form",
    })
});
