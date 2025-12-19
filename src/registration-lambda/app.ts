import middy from '@middy/core';
import httpRouter from '@middy/http-router';
import { userEventRegistration } from './service/user-event-registration.service';
import { listEventAttendees } from './service/list-event-attendees.service';
import { listUserRegistrations } from './service/list-user-registrations.service';
import { updateAttendeeRegistration } from './service/update-attendee-registration.service';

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
    },
    {
        method: 'GET',
        path: '/users/{userId}/registrations',
        handler: listUserRegistrations
    },
    {
        method: 'PUT',
        path: '/registrations/{eventId}/{userId}',
        handler: updateAttendeeRegistration
    }
])


export const handler = middy(router);