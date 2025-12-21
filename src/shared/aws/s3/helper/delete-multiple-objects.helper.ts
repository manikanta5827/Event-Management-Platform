import { s3client } from "../config/s3.client";
import { DeleteObjectsCommand } from "@aws-sdk/client-s3";
import baseLogger from "../../../utils/logger.util";
const logger = baseLogger.createChild({
    serviceName: "delete-multiple-objects-helper"
});

const MATERIALS_BUCKET = process.env.MATERIALS_BUCKET;

if (!MATERIALS_BUCKET) {
    logger.error("MATERIALS_BUCKET is not passed in env");
    throw new Error("MATERIALS_BUCKET is not passed in env");
}

type deletableObjectType = { Key: string }[];

export const deleteMultipleObjects = async (objectsToDelete: deletableObjectType) => {
    const params = {
        Bucket: MATERIALS_BUCKET,
        Delete: {
            Objects: objectsToDelete,
            Quiet: false,
        }
    };

    try {
        const command = new DeleteObjectsCommand(params);
        await s3client.send(command);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Something went wrong";
        logger.error(`Error deleting objects:: ${errorMessage}`);
        throw error;
    }

}