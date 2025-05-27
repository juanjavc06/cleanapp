import { PermissionType } from "./permission.type";

export interface RoleProps {
  name?: string | null;
  description?: string | null;
  editable?: boolean;
  permissions?: PermissionType[];
}