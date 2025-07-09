export interface CreateUserDto {
  name: string;
  familyName?: string;
  email: string;
  password?: string;
  avatar?: any;
  color?: string;
  active: boolean;
  rol_id: string;
}
