import { fetcher } from "@/lib/fetcher";
import type { User } from "@/features/users/models/user.model";
import type { LoginDto } from "../dtos/login.dto";
import type { RegisterDto } from "../dtos/register.dto";

export async function login(payload: LoginDto): Promise<User> {
  return await fetcher("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function register(payload: RegisterDto): Promise<User> {
  return await fetcher("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function logout(): Promise<void> {
  await fetcher("/auth/logout", { method: "POST" });
}

export async function getProfile(): Promise<User> {
  return await fetcher("/auth/profile", { method: "GET" });
}
