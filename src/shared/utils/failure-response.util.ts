import logger from './logger.util';
logger.appendKeys({serviceName: "failure-response"})
import { parse } from 'stack-trace';
import path from "path";

const sendErrorResponse = (err: any) => {
    const errorMessage = err instanceof Error ? err.message : "Something went wrong";
    const stackFrames = parse(err); 

    if(stackFrames[0]) {
        let fileName = path.basename(stackFrames[0].getFileName() ?? 'fileNotfound');
        let lineNumber = stackFrames[0].getLineNumber() ?? "LineNumberNotFound";
        let functionName = stackFrames[0].getFunctionName() ?? "FunctionNameNotFound";

        let logMessage = `[CRITICAL]: Error happened in file::${fileName} Line::${lineNumber} FunctioName::${functionName} Message::${errorMessage}`;

        logger.warn(logMessage);
    }

    return {
        statusCode: 500,
        body: JSON.stringify({
            status: "failed",
            message: errorMessage
        }),
    };
}

export default sendErrorResponse;