import baseLogger from "../../shared/utils/logger.util"
const logger = baseLogger.createChild({
    serviceName: "registration-created-event-service"
})


export const registrationCreatedEvent = async (data: any): Promise<void> => {
    try {
        logger.info("registration created event triggered");

        logger.info(`${JSON.stringify(data)}`);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Something went wrong";
        logger.error(errorMessage);
    }
}