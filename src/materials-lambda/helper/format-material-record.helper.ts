import { materialRecordType } from "../types/material-record.types";

export const formatMaterialRecord = (response: Record<string,string>) : materialRecordType =>{
    return {
        eventId: response.PK?.split('#')[1],
        fileKey: response.fileKey,
        fileSize: response.fileSize,
        createdAt: response.createdAt
    }
}