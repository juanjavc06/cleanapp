import type { User } from "@/features/users/models/user.model";

export interface AuthResponse {
  token: string;
  user: User;
}
