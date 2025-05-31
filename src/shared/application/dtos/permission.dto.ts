
export interface PermissionDTO {    
    name: string;
    title: string;
    permission: boolean | Map<string, PermissionDTO>;
}

export type PermissionDTOType = PermissionDTO | Map<string, PermissionDTO>;





