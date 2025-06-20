"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { LoginDto } from "../dtos/login.dto";
import { useAuth } from "../providers/auth.provider";

const schema = z.object({
  email: z.string().email({ message: "Correo inválido" }),
  password: z.string().min(6, { message: "Mínimo 6 caracteres" }),
  keepSession: z.boolean().optional(),
});

type FormData = z.infer<typeof schema>;

export function LoginForm() {
  const {
    register: registerInput,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });
  const { login } = useAuth();

  const onSubmit = async (data: FormData) => {
    try {
      await login(data as LoginDto);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-sm mx-auto">
      <div className="flex justify-center">
        <img
          src="/logo.svg"
          alt="Logo de la aplicación"
          className="w-40 w-auto mb-6"
        />
      </div>
      <div className="grid gap-2">
        <label htmlFor="email" className="text-sm font-medium">
          Correo electrónico
        </label>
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
        <label htmlFor="password" className="text-sm font-medium">
          Contraseña
        </label>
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
      <div className="flex items-center space-x-2">
        <Checkbox id="keepSession" {...registerInput("keepSession")} />
        <Label htmlFor="keepSession">Mantener la sesión iniciada</Label>
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Iniciando..." : "Iniciar Sesión"}
      </Button>
    </form>
  );
}
