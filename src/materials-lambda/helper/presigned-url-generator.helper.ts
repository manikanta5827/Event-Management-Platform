import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3 = new S3Client({ region: "ap-south-1" });
const BUCKET_NAME = process.env.BUCKET_NAME;
const PRESIGNED_URL_VALIDATION_TIME = process.env.PRESIGNED_URL_VALIDATION_TIME;

if (!BUCKET_NAME) throw new Error("BUCKET NAME is not passed in env");
if(!PRESIGNED_URL_VALIDATION_TIME) throw new Error("PRESIGNED_URL_VALIDATION_TIME is not passed in env");

// TODO :: use post presigned url for setting content length
export async function generateUrl(eventId: string, materialId: string): Promise<string> {
    return getSignedUrl(
        s3,
        new PutObjectCommand({
            Bucket: BUCKET_NAME,
            Key: `events/${eventId}/materials/${materialId}_${Date.now()} `,
        }),
        { expiresIn: Number(PRESIGNED_URL_VALIDATION_TIME) }
    );
}
