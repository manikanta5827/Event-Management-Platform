import { SendEmailCommand } from "@aws-sdk/client-ses";
import { sesClient } from '../config/ses.client';


export async function sendEmail(sender: string, receiver: string, subject: string, body: string): Promise<void> {
    console.log(`sender:: ${sender}, receiver:: ${receiver}`);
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
        console.log(`Email sent :: ${result.MessageId}`);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Something went wrong";
        console.error(`Error sending email :: ${errorMessage}`);
        throw error;
    }
}
