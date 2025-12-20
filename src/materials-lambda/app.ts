import middy from '@middy/core';
import httpRouter from '@middy/http-router'
import { uploadMaterialHandler } from './service/upload-material.service';
import { listMaterialsHandler } from './service/list-materials.service';

const router = httpRouter([
    {
        method: 'POST',
        path: '/events/{eventId}/materials',
        handler: uploadMaterialHandler
    },
    {
        method: 'GET',
        path: '/events/{eventId}/materials',
        handler: listMaterialsHandler
    }
])


export const handler = middy(router);