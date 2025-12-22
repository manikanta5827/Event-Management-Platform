import { createNewEventHandler } from './service/create-event.service';
import { getEventHandler } from './service/get-event.service';
import { updateEventHandler } from './service/update-event.service';
import { deleteEventHandler } from './service/delete-event.service';
import { getAllEventsHandler } from './service/get-all-events.service';
import { getAllEventsByStatusHandler } from './service/get-all-events-status.service';
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  const path = event.requestContext.resourcePath;
  const method = event.requestContext.httpMethod;

  if (path === "/events" && method === "POST") return await createNewEventHandler(event);
  if (path === "/events/{eventId}" && method === "GET") return await getEventHandler(event);
  if (path === "/events/{eventId}" && method === "PUT") return await updateEventHandler(event);
  if (path === "/events/{eventId}" && method === "DELETE") return await deleteEventHandler(event);
  if (path === "/organizers/{orgId}/events" && method === "GET") return await getAllEventsHandler(event);
  if (path === "/events" && method === "GET") return await getAllEventsByStatusHandler(event);

  return {
    statusCode: 500,
    body: "Path not configured"
  }
}

