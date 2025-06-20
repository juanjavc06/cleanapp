"use client";

import { ResetForm } from "@/features/auth/components/reset-form";

export default function ResetPage() {
  return (
    <div className="flex min-h-screen">
      <div className="w-full md:w-1/2 flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-5">
          <h1 className="text-2xl font-semibold">Restablecer Contraseña</h1>
          <div className="space-y-4">
            <ResetForm />
          </div>
        </div>
      </div>
      <div className="hidden md:block md:w-1/2 bg-[url('/backgrounds/login_bg.png')] bg-cover bg-center" />
    </div>
  );
}
