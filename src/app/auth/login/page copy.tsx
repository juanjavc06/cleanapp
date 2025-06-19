"use client"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { FaFacebook, FaGoogle, FaLinkedin } from "react-icons/fa"
import Link from "next/link"

export default function AuthLoginForm() {
  return (
    <div className="flex min-h-screen">
      {/* Columna izquierda */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-5">
          <h1 className="text-2xl font-semibold">Inicia Sesión en tu cuenta</h1>
          <p className="text-sm text-muted-foreground">Libera el potencial de tu negocio</p>

          <div className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Correo Electrónico</Label>
              <Input id="email" type="email" placeholder="correo@ejemplo.com" />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input id="password" type="password" />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox id="remember" defaultChecked />
                <Label htmlFor="remember">Mantener la sesión iniciada</Label>
              </div>
              <Link href="#" className="text-sm text-blue-500 hover:underline">
                Recuperar Contraseña
              </Link>
            </div>

            <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white">
              Iniciar Sesión
            </Button>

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
