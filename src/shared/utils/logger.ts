import { Logger } from "@aws-lambda-powertools/logger";

const logger = new Logger({
    logLevel: process.env.LOG_LEVEL ?? "INFO",
});

export default logger;
