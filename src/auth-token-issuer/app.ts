import { userRegistrationHandler } from './service/user-registration.service';
import { userLoginHandler } from './service/user-login.service';
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    const path = event.requestContext.resourcePath;
    const method = event.requestContext.httpMethod;

    if (path === "/user/create" && method === "POST") return userRegistrationHandler(event);
    if (path === "/user/login" && method === "GET") return userLoginHandler(event);

    return {
        statusCode: 500,
        body: "Path not specified"
    }
}