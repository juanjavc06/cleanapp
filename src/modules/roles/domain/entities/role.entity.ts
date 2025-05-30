import { RoleProps } from "../interfaces/role-props.interface";
import { Permission } from "./permission.entity";
import { PermissionProps } from "../interfaces/permission-props.interface";


export class Role {

  constructor(
    public readonly _id: string | undefined,
    public name: string,
    public description: string | undefined,
    
    public type: number = 0,
    public editable: boolean = true,

    public permissions?: Permission[],
  ) {
    if (!permissions) this.permissions = [];
    if (!name) throw new Error('El nombre del rol es obligatorio');
  }

  static create(props: RoleProps) {
    return new Role(
      props._id,
      props.name,
      props.description ?? undefined,
      props.type ?? 0,
      props.editable ?? true,
      props.permissions?.map((perm) => Permission.create(<PermissionProps>perm)));
  }


  addPermission(permission: Permission) {
    this.permissions?.push(permission);
  }

  hasPermissionByName(permissionName: string): boolean {
    return this.permissions?.some(p => p.name === permissionName) ?? false;
  }
}
