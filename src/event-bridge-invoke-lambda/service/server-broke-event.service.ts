import { sendEmail } from "../../shared/aws/ses/helper/email-sender.helper";

const MASTER_EMAIL = process.env.MASTER_EMAIL;

if (!MASTER_EMAIL) {
    console.error("MASTER_EMAIL is not passed in env");
    throw new Error("MASTER_EMAIL is not passed in env");
}

export const serverBrokeEvent = async (event: { errorMessage: string }): Promise<void> => {
    try {
        console.log("registration created event triggered");

        // send emails to attendee
        console.log("Sending email to admin");
        await sendEmail(MASTER_EMAIL, MASTER_EMAIL, `Server Broke ${new Date().toISOString()}`,
            `Hi Master
            Production server broke due to ${event.errorMessage}
            
            Please take a look into it`);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Something went wrong";
        console.error(errorMessage);
    }
}