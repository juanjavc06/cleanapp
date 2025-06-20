import { fetcher } from "@/lib/fetcher";
import type { User } from "@/features/users/models/user.model";
import type {
  LoginDto,
  RegisterDto,
  RecoveryPasswordDto,
  UpdatePasswordTokenDto,
} from "../dtos";
import type { AuthResponse } from "../models/auth-response.model";

export async function login(payload: LoginDto): Promise<AuthResponse> {
  return await fetcher("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function register(payload: RegisterDto): Promise<AuthResponse> {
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

export async function recovery(
  payload: RecoveryPasswordDto,
): Promise<void> {
  await fetcher("/auth/recovery", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function reset(
  payload: UpdatePasswordTokenDto,
): Promise<void> {
  await fetcher("/auth/reset", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
