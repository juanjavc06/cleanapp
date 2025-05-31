import { Permission, RolePermission } from "../entities/permission.entity";
import { PermissionProps } from "./permission-props.interface";

export interface RoleProps {
    _id?: string;
    name: string;
    editable?: boolean;
    type?: number;
    description?: string;
    permissions?: string[];
}