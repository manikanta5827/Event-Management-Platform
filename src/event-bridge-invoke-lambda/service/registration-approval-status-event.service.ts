import { sendEmail } from "../../shared/aws/ses/helper/email-sender.helper";
import baseLogger from "../../shared/utils/logger.util"
import { registrationApprovalStatusType } from "../types/registration-approval-status-event.types";
const logger = baseLogger.createChild({
    serviceName: "registration-approval-status-service"
})

const MASTER_EMAIL = process.env.MASTER_EMAIL;

if (!MASTER_EMAIL) {
    logger.error("MASTER_EMAIL is not passed in env");
    throw new Error("MASTER_EMAIL is not passed in env");
}

export const registrationApprovalStatusEvent = async (event: registrationApprovalStatusType): Promise<void> => {
    try {
        logger.info("registration created event triggered");

        // send emails to attendee
        logger.info("Sending email to admin");
        await sendEmail(MASTER_EMAIL, event.attendeeEmail, "Registration status for event",
            `Hi ${event.attendeeName}
             Organiser ${event.approvalStatus} for the event ${event.eventName}`);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Something went wrong";
        logger.error(errorMessage);
    }
}