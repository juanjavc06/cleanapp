"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { RegisterDto } from "../dtos/register.dto";
import { useAuth } from "../providers/auth.provider";

const schema = z.object({
  name: z.string().min(1, { message: "Nombre requerido" }),
  familyName: z.string().optional(),
  email: z.string().email({ message: "Correo inválido" }),
  password: z.string().min(6, { message: "Mínimo 6 caracteres" }),
});

type FormData = z.infer<typeof schema>;

export function RegisterForm() {
  const {
    register: registerInput,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });
  const { register: registerUser } = useAuth();

  const onSubmit = async (data: FormData) => {
    try {
      await registerUser(data as RegisterDto);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-sm mx-auto">
      {/* <div className="flex justify-center">
        <img
          src="/logo.svg"
          alt="Logo de la aplicación"
          className="h-16 w-auto mb-6"
        />
      </div> */}

      <div className="grid gap-2">
        <label htmlFor="name" className="text-sm font-medium">Nombre</label>
        <Input
          id="name"
          {...registerInput("name")}
          placeholder="Nombre"
        />
        {errors.name && (
          <span className="text-xs text-red-500">{errors.name.message}</span>
        )}
      </div>

      <div className="grid gap-2">
        <label htmlFor="familyName" className="text-sm font-medium">Apellido</label>
        <Input
          id="familyName"
          {...registerInput("familyName")}
          placeholder="Apellido"
        />
        {errors.familyName && (
          <span className="text-xs text-red-500">{errors.familyName.message}</span>
        )}
      </div>

      <div className="grid gap-2">
        <label htmlFor="email" className="text-sm font-medium">Correo electrónico</label>
        <Input
          id="email"
          {...registerInput("email")}
          type="email"
          placeholder="correo@ejemplo.com"
        />
        {errors.email && (
          <span className="text-xs text-red-500">{errors.email.message}</span>
        )}
      </div>

      <div className="grid gap-2">
        <label htmlFor="password" className="text-sm font-medium">Contraseña</label>
        <Input
          id="password"
          {...registerInput("password")}
          type="password"
          placeholder="••••••••"
        />
        {errors.password && (
          <span className="text-xs text-red-500">{errors.password.message}</span>
        )}
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Registrando..." : "Registrarse"}
      </Button>
    </form>
  );
}
