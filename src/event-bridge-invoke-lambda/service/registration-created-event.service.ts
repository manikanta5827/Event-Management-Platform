import { sendEmail } from "../../shared/aws/ses/helper/email-sender.helper";
import baseLogger from "../../shared/utils/logger.util"
import { registrationCreatedEventType } from "../types/registration-created-event.types";
const logger = baseLogger.createChild({
    serviceName: "registration-created-event-service"
})

const MASTER_EMAIL = process.env.MASTER_EMAIL;

if(!MASTER_EMAIL) {
    logger.error("MASTER_EMAIL is not passed in env");
    throw new Error("MASTER_EMAIL is not passed in env");
}

export const registrationCreatedEvent = async (event: registrationCreatedEventType): Promise<void> => {
    try {
        logger.info("registration created event triggered");

        // logger.info(data);
        // let event: registrationCreatedEventType = JSON.parse(data);

        // send emails to admin
        logger.info("Sending email to admin");
        await sendEmail(MASTER_EMAIL, event.organiserEmail, "Attendee Approval for event",
            `Attendee ${event.attendeeName} of id ${event.attendeeId} is asking for approval for event ${event.eventName} of id ${event.eventId}`);
        
        // send emails to attendee
        logger.info("sending email to attendee");
        await sendEmail(MASTER_EMAIL, event.attendeeEmail, "Registration for event Successful",
            `Successfully registered for event ${event.eventName} of id ${event.eventId}`);

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Something went wrong";
        logger.error(errorMessage);
    }
}