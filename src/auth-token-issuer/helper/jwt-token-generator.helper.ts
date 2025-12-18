import jwt from "jsonwebtoken";
import type { StringValue } from "ms";

const AUTH_SECRET = process.env.AUTH_SECRET;
const AUTH_TOKEN_EXPIRES_IN = process.env.AUTH_TOKEN_EXPIRES_IN;

if (!AUTH_SECRET) {
    throw new Error('AUTH_SECRET is not passed in env');
}

if (!AUTH_TOKEN_EXPIRES_IN) {
    throw new Error('AUTH_TOKEN_EXPIRES_IN is not passed in env');
}

export const generateAuthToken = (userId: string, userType: string, userName: string): string => {
    const payload = { USER_TYPE: userType, USER_NAME: userName, USER_ID: userId };

    return jwt.sign(payload, AUTH_SECRET, { expiresIn: AUTH_TOKEN_EXPIRES_IN as StringValue});
}