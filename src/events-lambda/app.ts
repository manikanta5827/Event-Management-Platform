import middy from '@middy/core';
import httpRouter from '@middy/http-router'
import { createNewEventHandler } from './service/create-event.service';
import { getEventHandler } from './service/get-event.service';


const router = httpRouter([
  {
    method: 'POST',
    path: '/events',
    handler: createNewEventHandler
  }, {
    method: 'GET',
    path: '/events/{eventId}',
    handler: getEventHandler
  }
])

export const handler = middy(router);

