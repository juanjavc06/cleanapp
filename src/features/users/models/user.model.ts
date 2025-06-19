export interface User {
  _id: string; // ID generado por MongoDB
  name: string;
  familyName?: string;
  email: string;
  password?: string; // Usualmente no se envía al frontend, pero lo dejamos opcional
  avatar?: any;
  color?: string;
  active: boolean;
  rolId: string; // ID de la referencia al rol
  createdAt: string; // timestamps de Mongoose
  updatedAt: string;
}
