import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3 = new S3Client({ region: "ap-south-1" });
const BUCKET_NAME = process.env.BUCKET_NAME;
const PRESIGNED_URL_VALIDATION_TIME = process.env.PRESIGNED_URL_VALIDATION_TIME;

if (!BUCKET_NAME) {
    throw new Error("BUCKET NAME is not passed in env");
}

if(!PRESIGNED_URL_VALIDATION_TIME) {
    throw new Error("PRESIGNED_URL_VALIDATION_TIME is not passed in env");
}

export const downloadPreSignedUrlGenerator = async (objectPath: string): Promise<string> => {
  const command = new GetObjectCommand({ Bucket: BUCKET_NAME, Key: objectPath });
  return await getSignedUrl(s3, command, { expiresIn: Number(PRESIGNED_URL_VALIDATION_TIME) });
};
