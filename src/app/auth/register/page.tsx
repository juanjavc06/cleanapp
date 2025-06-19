"use client";

import { RegisterForm } from "@/features/auth/components/register-form";

export default function RegisterPage() {
  return (
    <div className="flex items-center justify-center min-h-screen p-6">
      <div className="w-full max-w-md space-y-5">
        <h1 className="text-2xl font-semibold text-center">Crear cuenta</h1>
        <RegisterForm />
      </div>
    </div>
  );
}
