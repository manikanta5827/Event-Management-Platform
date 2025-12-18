import baseLogger from './logger.util';

const logger = baseLogger.createChild({
    serviceName: "failureResponseUtil"
})

const sendErrorResponse = (err: any) => {
    const errorMessage = err instanceof Error ? err.message : "Something went wrong";
    logger.warn(errorMessage);

    return {
        statusCode: 500,
        body: JSON.stringify({
            status: "failed",
            message: errorMessage
        }),
    };
}

export default sendErrorResponse;