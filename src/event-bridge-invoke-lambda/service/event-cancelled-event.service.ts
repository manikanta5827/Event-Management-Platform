import { sendEmail } from "../../shared/aws/ses/helper/email-sender.helper";
import baseLogger from "../../shared/utils/logger.util"
import { eventCancelledEventType } from "../types/event-cancelled-event.types";
const logger = baseLogger.createChild({
    serviceName: "registration-created-event-service"
})

const MASTER_EMAIL = process.env.MASTER_EMAIL;

if (!MASTER_EMAIL) {
    logger.error("MASTER_EMAIL is not passed in env");
    throw new Error("MASTER_EMAIL is not passed in env");
}

export const eventCancelledEvent = async (event: eventCancelledEventType): Promise<void> => {
    try {
        logger.info("registration created event triggered");

        // logger.info(data);
        // let event: registrationCreatedEventType = JSON.parse(data);

        // send emails to admin
        logger.info("Sending email to admin");
        event.attendees.forEach(async (attendee) => {
            await sendEmail(MASTER_EMAIL, attendee.attendeeEmail, "Event Cancelled",
                `Hi ${attendee.attendeeName}
                 Event ${event.eventName} of id ${event.eventId} is cancelled , you are getting this email because you have registered for it.`);
        })
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Something went wrong";
        logger.error(errorMessage);
    }
}