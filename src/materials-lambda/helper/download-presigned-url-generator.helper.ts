import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3client } from "../../shared/aws/s3/config/s3.client";
import baseLogger from "../../shared/utils/logger.util";
const logger = baseLogger.createChild({
  serviceName: "download-presigned-url-generator-helper"
})

const MATERIALS_BUCKET = process.env.MATERIALS_BUCKET;
const PRESIGNED_URL_VALIDATION_TIME = process.env.PRESIGNED_URL_VALIDATION_TIME;

if (!MATERIALS_BUCKET) {
  logger.error("MATERIALS_BUCKET is not passed in env");
  throw new Error("MATERIALS_BUCKET is not passed in env");
}

if (!PRESIGNED_URL_VALIDATION_TIME) {
  throw new Error("PRESIGNED_URL_VALIDATION_TIME is not passed in env");
}

export const downloadPreSignedUrlGenerator = async (objectPath: string): Promise<string> => {
  const command = new GetObjectCommand({
      Bucket: MATERIALS_BUCKET,
      Key: objectPath
    });

  return await getSignedUrl(s3client, command, { expiresIn: Number(PRESIGNED_URL_VALIDATION_TIME) });
};
