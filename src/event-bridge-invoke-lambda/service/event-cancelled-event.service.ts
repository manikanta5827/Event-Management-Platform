import { sendEmail } from "../../shared/aws/ses/helper/email-sender.helper";
import { eventCancelledEventType } from "../types/event-cancelled-event.types";


const MASTER_EMAIL = process.env.MASTER_EMAIL;

if (!MASTER_EMAIL) {
    console.error("MASTER_EMAIL is not passed in env");
    throw new Error("MASTER_EMAIL is not passed in env");
}

export const eventCancelledEvent = async (event: eventCancelledEventType): Promise<void> => {
    try {
        console.log("event cancelled event triggered");

        // console.log(data);
        // let event: registrationCreatedEventType = JSON.parse(data);

        // send emails to admin
        console.log("Sending email to admin");
        event.attendees.forEach(async (attendee) => {
            await sendEmail(MASTER_EMAIL, attendee.attendeeEmail, "Event Cancelled",
                `Hi ${attendee.attendeeName}
                 Event ${event.eventName} of id ${event.eventId} is cancelled , you are getting this email because you have registered for it.`);
        })
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Something went wrong";
        console.error(errorMessage);
    }
}