import middy from '@middy/core';
import httpRouter from '@middy/http-router'
import { uploadMaterialHandler } from './service/upload-material.service';

const router = httpRouter([
    {
        method: 'POST',
        path: '/events/{eventId}/materials',
        handler: uploadMaterialHandler
    }
])


export const handler = middy(router);