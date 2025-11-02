import { RoleProps } from "../interfaces/role-props.interface";
import { RolePermission } from "./permission.entity";


// 1) Arbol de booleanos: Permite evaluar facilmente si el rol o el usuario dispone del permiso en cuestión, tambien guardar en el rol en este esquema
// 2) Arbol de Información: Permite obtener facilmente la información del permiso en cuestión, este es solo para leer los diferentes permisos y decidir la forma de guardarlos.

export class Role {

  constructor(
    public readonly _id: string | undefined,
    public name: string,
    public description: string | undefined,

    public type: number = 0,
    public editable: boolean = true,

    public permissions?: string[],
  ) {
    // if (!permissions) this.permissions = {};
    if (!name) throw new Error('El nombre del rol es obligatorio');
  }

  static create(props: RoleProps) {
    return new Role(
      props._id,
      props.name,
      props.description ?? undefined,
      props.type ?? 0,
      props.editable ?? true,
      props.permissions
    );
  }


  addPermission(permission: string) {
    this.permissions?.push(permission);
  }

  hasPermissionByName(permissionName: string): boolean {
    return this.permissions?.some(p => p === permissionName) ?? false;
  }
}
