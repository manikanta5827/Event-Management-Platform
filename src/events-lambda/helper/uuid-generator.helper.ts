import { customAlphabet } from 'nanoid';

const customChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890';
const customLength = 7;

const generateRandomUUID = (): string => {
    return customAlphabet(customChars, customLength)();
}

export default generateRandomUUID;