import { S3Client } from "@aws-sdk/client-s3";
import { createPresignedPost, PresignedPost } from "@aws-sdk/s3-presigned-post";

const s3 = new S3Client({ region: "ap-south-1" });
const BUCKET_NAME = process.env.BUCKET_NAME;
const PRESIGNED_URL_VALIDATION_TIME = process.env.PRESIGNED_URL_VALIDATION_TIME;
const CONTENT_LENGTH_RANGE = process.env.CONTENT_LENGTH_RANGE;

if (!BUCKET_NAME) {
    throw new Error("BUCKET NAME is not passed in env");
}
if (!PRESIGNED_URL_VALIDATION_TIME) {
    throw new Error("PRESIGNED_URL_VALIDATION_TIME is not passed in env");
}

if (!CONTENT_LENGTH_RANGE) {
    throw new Error("CONTENT_LENGTH_RANGE is not passed in env");
}

// TODO :: use post presigned url for setting content length
export async function uploadPreSignedUrlGenerator(objectPath: string): Promise<PresignedPost> {
    return await createPresignedPost(s3, {
        Bucket: BUCKET_NAME as string,
        Key: objectPath,
        Conditions: [
            ["content-length-range", 0, Number(CONTENT_LENGTH_RANGE)]
        ],
        Expires: Number(PRESIGNED_URL_VALIDATION_TIME)
    });
}