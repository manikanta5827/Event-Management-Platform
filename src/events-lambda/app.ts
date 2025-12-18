import middy from '@middy/core';
import httpRouter from '@middy/http-router'
import { createNewEventHandler } from './service/create-event.service';
import { getEventHandler } from './service/get-event.service';
import { updateEventHandler } from './service/update-event.service';
import { deleteEventHandler } from './service/delete-event.service';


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
  }
])

export const handler = middy(router);

