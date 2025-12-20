import { materialRecordType } from "../types/material-record.types";

export const formatMaterialRecord = (response: Record<string,string>) : materialRecordType =>{
    return {
        eventId: response.PK?.split('#')[1],
        fileName: response.fileName,
        fileSize: response.fileSize,
        createdAt: response.createdAt
    }
}