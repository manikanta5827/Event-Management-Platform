import { uploadMaterialHandler } from './service/upload-material.service';
import { listMaterialsHandler } from './service/list-materials.service';
import { getMaterialHandler } from './service/get-material.service';
import { deleteMaterialHandler } from './service/delete-material.service';
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';


export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    const path = event.requestContext.resourcePath;
    const method = event.requestContext.httpMethod;

    if (path === "/events/{eventId}/materials" && method === "POST") return uploadMaterialHandler(event);
    if (path === "/events/{eventId}/materials" && method === "GET") return listMaterialsHandler(event);
    if (path === "/materials/{eventId}/{materialId}/download" && method === "GET") return getMaterialHandler(event);
    if (path === "/materials/{eventId}/{materialId}" && method === "DELETE") return deleteMaterialHandler(event);

    return {
        statusCode: 500,
        body: "Path not configured"
    }
}