import { s3client } from "../../shared/aws/s3/config/s3.client";
import { createPresignedPost, PresignedPost } from "@aws-sdk/s3-presigned-post";
import baseLogger from "../../shared/utils/logger.util";
const logger = baseLogger.createChild({
    serviceName:"upload-presigned-url-generator-helper"
})

const MATERIALS_BUCKET = process.env.MATERIALS_BUCKET;
const PRESIGNED_URL_VALIDATION_TIME = process.env.PRESIGNED_URL_VALIDATION_TIME;
const CONTENT_LENGTH_RANGE = process.env.CONTENT_LENGTH_RANGE;

if (!MATERIALS_BUCKET) {
    logger.warn("MATERIALS_BUCKET is not passed in env");
    throw new Error("MATERIALS_BUCKET is not passed in env");
}
if (!PRESIGNED_URL_VALIDATION_TIME) {
    throw new Error("PRESIGNED_URL_VALIDATION_TIME is not passed in env");
}

if (!CONTENT_LENGTH_RANGE) {
    throw new Error("CONTENT_LENGTH_RANGE is not passed in env");
}

export async function uploadPreSignedUrlGenerator(objectPath: string): Promise<PresignedPost> {
    return await createPresignedPost(s3client, {
        Bucket: MATERIALS_BUCKET as string,
        Key: objectPath,
        Conditions: [
            ["content-length-range", 0, Number(CONTENT_LENGTH_RANGE)]
        ],
        Expires: Number(PRESIGNED_URL_VALIDATION_TIME)
    });
}