"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { register as registerUser } from "../services/auth.service";
import type { RegisterDto } from "../dtos/register.dto";

const schema = z.object({
  name: z.string().min(1),
  familyName: z.string().optional(),
  email: z.string().email(),
  password: z.string().min(6),
});

type FormData = z.infer<typeof schema>;

export function RegisterForm() {
  const {
    register: registerInput,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    try {
      await registerUser(data as RegisterDto);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input {...registerInput("name")}
        placeholder="Nombre" />
      {errors.name && (
        <span className="text-xs text-red-500">{errors.name.message}</span>
      )}
      <Input {...registerInput("familyName")}
        placeholder="Apellido" />
      {errors.familyName && (
        <span className="text-xs text-red-500">{errors.familyName.message}</span>
      )}
      <Input {...registerInput("email")}
        type="email" placeholder="correo@ejemplo.com" />
      {errors.email && (
        <span className="text-xs text-red-500">{errors.email.message}</span>
      )}
      <Input {...registerInput("password")}
        type="password" placeholder="Contraseña" />
      {errors.password && (
        <span className="text-xs text-red-500">{errors.password.message}</span>
      )}
      <Button type="submit" disabled={isSubmitting} className="w-full">
        Registrarse
      </Button>
    </form>
  );
}
