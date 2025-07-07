export interface User {
  _id: string;
  name: string;
  familyName?: string;
  email: string;
  password?: string;
  avatar?: any;
  color?: string;
  active: boolean;
  rolId: string;
  createdAt: string;
  updatedAt: string;
}
