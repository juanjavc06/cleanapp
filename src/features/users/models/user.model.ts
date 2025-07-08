import { FileModel } from "@/models/file";

export interface User {
  _id: string;
  name: string;
  familyName?: string;
  email: string;
  password?: string;
  avatar?: FileModel;
  color?: string;
  active: boolean;
  rolId: string;
  createdAt: string;
  updatedAt: string;
}
