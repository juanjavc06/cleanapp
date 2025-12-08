import { FileModel } from "@/models/file";

export interface Customer {
  _id: string;
  name: string;
  familyName?: string;
  email: string;
  avatar?: FileModel;
  color?: string;
  active: boolean;
  rol_id?: string;
  createdAt?: string;
  updatedAt?: string;
}
