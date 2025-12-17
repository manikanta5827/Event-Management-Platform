import middy from '@middy/core';
import httpRouter from '@middy/http-router'
import { createEvent } from './service/create-event.service';


const router = httpRouter([
  {
    method: 'POST',
    path: '/events',
    handler: createEvent
  }
])

export const handler = middy(router);

