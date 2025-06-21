"use client"

import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { FaFacebook, FaGoogle, FaLinkedin } from "react-icons/fa"
import Link from "next/link"
import { LoginForm } from "@/features/auth/components/login-form"

export default function AuthLoginForm() {
  return (
    <div className="flex min-h-screen">
      {/* Columna izquierda */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-5">
          
          <div className="space-y-4 max-w-sm mx-auto">
            <div className="flex justify-center">
              <img src="/logo.svg" alt="Logo" className="w-40 w-auto mb-6" />
            </div>
          </div>
          
          <h1 className="text-2xl font-semibold">Inicia Sesión en tu cuenta</h1>
          <p className="text-sm text-muted-foreground">Libera el potencial de tu negocio</p>

          <div className="space-y-4">
            <LoginForm />

            <p className="text-center text-sm">
              ¿No tienes una cuenta?{" "}
              <Link href="#" className="text-blue-500 hover:underline">
                Crea una cuenta
              </Link>
            </p>

            <div className="flex items-center gap-2">
              <Separator className="flex-1" />
              <span className="text-sm text-muted-foreground">ó</span>
              <Separator className="flex-1" />
            </div>

            <div className="grid gap-2">
              <Button variant="outline" className="w-full">
                <FaFacebook className="mr-2" /> Iniciar Sesión con Facebook
              </Button>
              <Button variant="outline" className="w-full">
                <FaGoogle className="mr-2" /> Iniciar Sesión con Google
              </Button>
              <Button variant="outline" className="w-full">
                <FaLinkedin className="mr-2" /> Iniciar Sesión con Linkedin
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="hidden md:block md:w-1/2 bg-[url('/backgrounds/login_bg.png')] bg-cover bg-center" />
    </div>
  )
}
