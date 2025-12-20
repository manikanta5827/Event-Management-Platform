import middy from '@middy/core';
import httpRouter from '@middy/http-router';
import { userRegistrationHandler } from './service/user-registration.service';
import { userLoginHandler } from './service/user-login.service';

const router = httpRouter([
    {
        method: 'POST',
        path: '/user/create',
        handler: userRegistrationHandler
    },
    {
        method: 'GET',
        path: '/user/login',
        handler: userLoginHandler
    }
])


export const handler = middy(router);