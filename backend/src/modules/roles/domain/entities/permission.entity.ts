import { PermissionProps } from "../interfaces/permission-props.interface";



export type RolePermission = boolean | Map<string, RolePermission>;


export class Permission {
  constructor(
    public name: string,
    public title: string,
    public description: string | undefined = undefined,
    public required: string[] = [],
    public permissions: Permission[] = [],
  ) {
    if (!name) throw new Error('El nombre del permiso es obligatorio');
    if (!title) throw new Error('El título del permiso es obligatorio');
  }

  static create(props: PermissionProps): Permission {
    return new Permission(
      props.name,
      props.title,
      props.description,
      props.required,
      props?.permissions?.map((perm) => Permission.create(<PermissionProps>perm)) ?? [],
    );
  }

  hasNestedPermissions(): boolean {
    return this.permissions && this.permissions.length > 0;
  }

  addChild(permission: Permission) {
    this.permissions.push(permission);
  }
}
