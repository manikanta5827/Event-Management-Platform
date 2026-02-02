import { sendEmail } from "../../shared/aws/ses/helper/email-sender.helper";
import { registrationCreatedEventType } from "../types/registration-created-event.types";

const MASTER_EMAIL = process.env.MASTER_EMAIL;

if(!MASTER_EMAIL) {
    console.error("MASTER_EMAIL is not passed in env");
    throw new Error("MASTER_EMAIL is not passed in env");
}

export const registrationCreatedEvent = async (event: registrationCreatedEventType): Promise<void> => {
    try {
        console.log("registration created event triggered");

        // console.log(data);
        // let event: registrationCreatedEventType = JSON.parse(data);

        // send emails to admin
        console.log("Sending email to admin");
        await sendEmail(MASTER_EMAIL, event.organiserEmail, "Attendee Approval for event",
            `Attendee ${event.attendeeName} of id ${event.attendeeId} is asking for approval for event ${event.eventName} of id ${event.eventId}`);
        
        // send emails to attendee
        console.log("sending email to attendee");
        await sendEmail(MASTER_EMAIL, event.attendeeEmail, "Registration for event Successful",
            `Successfully registered for event ${event.eventName} of id ${event.eventId}`);

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Something went wrong";
        console.error(errorMessage);
    }
}