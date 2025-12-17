import { customAlphabet } from 'nanoid';

const customChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const customLength = 5;

const generateRandomUUID = (): string => {
    return customAlphabet(customChars, customLength)();
}

export default generateRandomUUID;