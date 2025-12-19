import middy from '@middy/core';
import httpRouter from '@middy/http-router';
import { userEventRegistration } from './service/user-event-registration.service';

const router = httpRouter([
    {
        method: 'POST',
        path: '/events/{eventId}/register',
        handler: userEventRegistration
    }
])


export const handler = middy(router);