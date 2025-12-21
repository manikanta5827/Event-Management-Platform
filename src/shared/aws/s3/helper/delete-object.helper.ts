import { DeleteObjectCommand, S3ServiceException } from "@aws-sdk/client-s3";
import { s3client } from "../config/s3.client";
import baseLogger from "../../../utils/logger.util";
const logger = baseLogger.createChild({
    serviceName: "delete-object-helper"
})
const MATERIALS_BUCKET = process.env.MATERIALS_BUCKET;

if (!MATERIALS_BUCKET) {
    logger.error("MATERIALS_BUCKET is not passed in env");
    throw new Error("MATERIALS_BUCKET is not passed in env");
}

export const deleteObject = async (fileKey: string) => {
    try {
        const command = new DeleteObjectCommand({
            Bucket: MATERIALS_BUCKET,
            Key: fileKey,
        })
        await s3client.send(command);
    } catch (error) {
        if (error instanceof S3ServiceException && error.name === "NoSuchBucket") {
            logger.error(`Error from S3 while deleting object from ${MATERIALS_BUCKET}. The bucket doesn't exist.`,);
        } else if (error instanceof S3ServiceException) {
            console.error(`Error from S3 while deleting object from ${MATERIALS_BUCKET}.  ${error.name}: ${error.message}`,);
        } else {
            throw error;
        }
    }
};

