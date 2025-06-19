export interface Role {
  _id: string;
  nombre: string;
  descripcion?: string;
  permisos: Record<string, any>;
  editable: boolean;
}
