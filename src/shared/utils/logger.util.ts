import { Logger } from "@aws-lambda-powertools/logger";

const baseLogger = new Logger({
  logLevel: process.env.LOG_LEVEL ?? "INFO",
});

export default baseLogger;