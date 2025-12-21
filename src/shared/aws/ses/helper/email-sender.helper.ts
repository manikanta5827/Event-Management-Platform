import { SendEmailCommand } from "@aws-sdk/client-ses";
import { sesClient } from '../config/ses.client';
import baseLogger from "../../../utils/logger.util";
const logger = baseLogger.createChild({
    serviceName: "email-sender-helper"
})


export async function sendEmail(sender: string, receiver: string, subject: string, body: string): Promise<void> {
    logger.info(`sender:: ${sender}, receiver:: ${receiver}`);
    const params = {
        Source: sender,
        Destination: {
            ToAddresses: [receiver],
        },
        Message: {
            Subject: {
                Data: subject,
            },
            Body: {
                Text: {
                    Data: body,
                },
            },
        },
    };

    try {
        const result = await sesClient.send(new SendEmailCommand(params));
        logger.info(`Email sent :: ${result.MessageId}`);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Something went wrong";
        logger.error(`Error sending email :: ${errorMessage}`);
        throw error;
    }
}
