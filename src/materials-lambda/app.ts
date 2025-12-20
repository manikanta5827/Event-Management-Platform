import middy from '@middy/core';
import httpRouter from '@middy/http-router'
import { uploadMaterialHandler } from './service/upload-material.service';
import { listMaterialsHandler } from './service/list-materials.service';
import { getMaterialHandler } from './service/get-material.service';
import { deleteMaterialHandler } from './service/delete-material.service';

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
    },
    {
        method: 'GET',
        path: '/materials/{eventId}/{materialId}/download',
        handler: getMaterialHandler
    },
    {
        method: 'DELETE',
        path: '/materials/{eventId}/{materialId}',
        handler: deleteMaterialHandler
    }
])


export const handler = middy(router);