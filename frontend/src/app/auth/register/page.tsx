"use client";

import { RegisterForm } from "@/features/auth/components/register-form";

export default function RegisterPage() {
  return (
    <div className="flex items-center justify-center min-h-screen p-6">
      <div className="w-full max-w-md space-y-5">

        <div className="space-y-4 max-w-sm mx-auto">
          <div className="flex justify-center">
            <img src="/logo.svg" alt="Logo" className="w-40 w-auto mb-6" />
          </div>
        </div>

        <h1 className="text-2xl font-semibold text-center">Crear cuenta</h1>
        <RegisterForm />
        
      </div>
    </div>
  );
}
