import jwt from "jsonwebtoken";
import type { StringValue } from "ms";
import { authTokenPayload } from "../../shared/types/auth-token-payload.types";

const AUTH_SECRET = process.env.AUTH_SECRET;
const AUTH_TOKEN_EXPIRES_IN = process.env.AUTH_TOKEN_EXPIRES_IN;

if (!AUTH_SECRET) {
    throw new Error('AUTH_SECRET is not passed in env');
}

if (!AUTH_TOKEN_EXPIRES_IN) {
    throw new Error('AUTH_TOKEN_EXPIRES_IN is not passed in env');
}

export const generateAuthToken = (userId: string, userType: string, userName: string, email: string): string => {
    const payload = { userType, userName, userId, email } as authTokenPayload;

    return jwt.sign(payload, AUTH_SECRET, { expiresIn: AUTH_TOKEN_EXPIRES_IN as StringValue });
}