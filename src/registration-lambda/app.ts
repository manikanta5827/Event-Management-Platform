import { userEventRegistrationHandler } from './service/user-event-registration.service';
import { listEventAttendeesHandler } from './service/list-event-attendees.service';
import { listUserRegistrationsHandler } from './service/list-user-registrations.service';
import { updateAttendeeRegistrationHandler } from './service/update-attendee-registration.service';
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    const path = event.requestContext.resourcePath;
    const method = event.requestContext.httpMethod;

    if (path === "/events/{eventId}/register" && method === 'POST') return userEventRegistrationHandler(event);
    if (path === "/events/{eventId}/attendees" && method === "GET") return listEventAttendeesHandler(event);
    if (path === "/users/{userId}/registrations" && method === "GET") return listUserRegistrationsHandler(event);
    if (path === "/registrations/{eventId}/{userId}" && method === "PUT") return updateAttendeeRegistrationHandler(event);

    return {
        statusCode: 500,
        body: "Path not specified"
    }
}