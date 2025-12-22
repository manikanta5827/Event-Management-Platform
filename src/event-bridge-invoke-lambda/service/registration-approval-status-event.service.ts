import { sendEmail } from "../../shared/aws/ses/helper/email-sender.helper";
import { registrationApprovalStatusType } from "../types/registration-approval-status-event.types";


const MASTER_EMAIL = process.env.MASTER_EMAIL;

if (!MASTER_EMAIL) {
    console.error("MASTER_EMAIL is not passed in env");
    throw new Error("MASTER_EMAIL is not passed in env");
}

export const registrationApprovalStatusEvent = async (event: registrationApprovalStatusType): Promise<void> => {
    try {
        console.log("registration created event triggered");

        // send emails to attendee
        console.log("Sending email to admin");
        await sendEmail(MASTER_EMAIL, event.attendeeEmail, "Registration status for event",
            `Hi ${event.attendeeName}
             Organiser ${event.approvalStatus} for the event ${event.eventName}`);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Something went wrong";
        console.error(errorMessage);
    }
}