import { Permission } from "../entities/permission.entity";

export interface PermissionProps {
    name: string;
    title: string;
    description: string;
    
    required?: string[];
    permissions?: Permission[];
}