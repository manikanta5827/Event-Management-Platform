import middy from '@middy/core';
import httpRouter from '@middy/http-router';
import { userEventRegistrationHandler } from './service/user-event-registration.service';
import { listEventAttendeesHandler } from './service/list-event-attendees.service';
import { listUserRegistrationsHandler } from './service/list-user-registrations.service';
import { updateAttendeeRegistrationHandler } from './service/update-attendee-registration.service';

const router = httpRouter([
    {
        method: 'POST',
        path: '/events/{eventId}/register',
        handler: userEventRegistrationHandler
    },
    {
        method: 'GET',
        path: '/events/{eventId}/attendees',
        handler: listEventAttendeesHandler
    },
    {
        method: 'GET',
        path: '/users/{userId}/registrations',
        handler: listUserRegistrationsHandler
    },
    {
        method: 'PUT',
        path: '/registrations/{eventId}/{userId}',
        handler: updateAttendeeRegistrationHandler
    }
])


export const handler = middy(router);