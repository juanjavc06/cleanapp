"use client";

import { RecoveryForm } from "@/features/auth/components/recovery-form";

export default function RecoveryPage() {
  return (
    <div className="flex min-h-screen">
      <div className="w-full md:w-1/2 flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-5">

          <div className="space-y-4 max-w-sm mx-auto">
            <div className="flex justify-center">
              <img src="/logo.svg" alt="Logo" className="w-40 w-auto mb-6" />
            </div>
          </div>

          <h1 className="text-2xl font-semibold">Recuperar Contraseña</h1>
          <p className="text-sm text-muted-foreground">
            Ingresa tu correo para recibir el enlace de recuperación
          </p>
          <div className="space-y-4">
            <RecoveryForm />
          </div>
        </div>
      </div>
      <div className="hidden md:block md:w-1/2 bg-[url('/backgrounds/login_bg.png')] bg-cover bg-center" />
    </div>
  );
}
