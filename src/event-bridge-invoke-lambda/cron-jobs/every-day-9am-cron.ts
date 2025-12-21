import baseLogger from "../../shared/utils/logger.util";

const logger = baseLogger.createChild({
    serviceName: "every-day-9am-cron-job"
})

export const everyDayCronJob = async () => {
    try {
        logger.info("every day 9am cron job triggered");
        
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Something went wrong";
        logger.error(errorMessage);
    }
}