import { queryEventByEventIdAndAttendee } from "../repository/every-day-cron-job.repo";
import { sendEmail } from "../../shared/aws/ses/helper/email-sender.helper";
import baseLogger from "../../shared/utils/logger.util";
import { getAllEvents } from "../repository/every-day-cron-job.repo";

const logger = baseLogger.createChild({
    serviceName: "every-day-9am-cron-job"
})

const MASTER_EMAIL = process.env.MASTER_EMAIL;

if (!MASTER_EMAIL) {
    logger.error("MASTER_EMAIL is not passed in env");
    throw new Error("MASTER_EMAIL is not passed in env");
}

export const everyDayCronJob = async () => {
    try {
        logger.info("every day 9am cron job triggered");

        // fetch all the events
        const { Items } = await getAllEvents();

        if (!Items || Items.length === 0) {
            logger.warn(`No Events found :: ${new Date()}`);
            return;
        }

        // get the details for further process
        let events: { eventId: string, eventName: string, placeOfVenue: string, timeOfVenue: string }[] = [];
        Items.forEach((Item) => {
            events.push({
                eventId: Item.PK.split('#')[1],
                eventName: Item.eventName,
                placeOfVenue: Item.placeOfVenue,
                timeOfVenue: Item.timeOfVenue
            })
        })

        logger.info(`${JSON.stringify(events)}`);

        // iterate over each event
        for (const event of events) {
            const { Items } = await queryEventByEventIdAndAttendee(event.eventId);

            if (!Items || Items.length === 0) {
                logger.warn(`No Attendees found for the event:: ${event.eventId}`);
                return;
            }

            // send email to each Attendee
            for (const Item of Items) {
                await sendEmail(MASTER_EMAIL, Item.attendeeEmail, "Reminder Notification for Upcoming Event",
                    `Hi ${Item.attendeeName}
                     You have an upcoming event of name ${event.eventName} , placeOfVenue :: ${event.placeOfVenue} on time :: ${event.timeOfVenue}`
                )
            }
        }
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Something went wrong";
        logger.error(errorMessage);
    }
}