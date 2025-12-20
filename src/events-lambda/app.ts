import middy from '@middy/core';
import httpRouter from '@middy/http-router'
import { createNewEventHandler } from './service/create-event.service';
import { getEventHandler } from './service/get-event.service';
import { updateEventHandler } from './service/update-event.service';
import { deleteEventHandler } from './service/delete-event.service';
import { getAllEventsHandler } from './service/get-all-events.service';
import { getAllEventsByStatusHandler } from './service/get-all-events-status.service';

const router = httpRouter([
  {
    method: 'POST',
    path: '/events',
    handler: createNewEventHandler
  }, {
    method: 'GET',
    path: '/events/{eventId}',
    handler: getEventHandler
  },
  {
    method: 'PUT',
    path: '/events/{eventId}',
    handler: updateEventHandler
  },
  {
    method: 'DELETE',
    path: '/events/{eventId}',
    handler: deleteEventHandler
  },
  {
    method: 'GET',
    path: '/organizers/{orgId}/events',
    handler: getAllEventsHandler
  },
  {
    method: 'GET',
    path: '/events',
    handler: getAllEventsByStatusHandler
  }
])

export const handler = middy(router);

