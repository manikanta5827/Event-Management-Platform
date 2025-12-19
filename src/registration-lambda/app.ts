import middy from '@middy/core';
import httpRouter from '@middy/http-router';
import { userEventRegistration } from './service/user-event-registration.service';
import { listEventAttendees } from './service/list-event-attendees.service';

const router = httpRouter([
    {
        method: 'POST',
        path: '/events/{eventId}/register',
        handler: userEventRegistration
    },
    {
        method: 'GET',
        path: '/events/{eventId}/attendees',
        handler: listEventAttendees
    }
])


export const handler = middy(router);