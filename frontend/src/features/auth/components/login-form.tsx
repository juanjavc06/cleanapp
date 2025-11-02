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
import { useState } from "react";

import { toast } from "sonner"
import { useRouter } from 'next/navigation';


const schema = z.object({
  email: z.string().email({ message: "Correo inválido" }),
  password: z.string().min(4, { message: "Mínimo 4 caracteres" }),
  keepSession: z.boolean().optional(),
});

type FormData = z.infer<typeof schema>;

export function LoginForm() {
  const {
    register: registerInput,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      keepSession: false,
    },
  });

  const router = useRouter();

  const [loading, setLoading] = useState<Boolean>(false)
  const { login } = useAuth();

  const onSubmit = async (data: FormData) => {
    try {
      setLoading(true)
      await login(data as LoginDto);
      router.push('/admin/usuarios');
      toast.success("Sesión Iniciada.", { position: "top-center", });
    } catch (e) {
      console.error(e);
      toast.error(e.message, { position: "top-center" });
    } finally {
      setLoading(false)
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-sm mx-auto">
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
          type="password"
          placeholder="••••••••"
          {...registerInput("password")}
        />
        {errors.password && (
          <span className="text-xs text-red-500">{errors.password.message}</span>
        )}
      </div>
      <div className="flex items-center space-x-2">
        <Checkbox
          id="keepSession"
          checked={watch("keepSession")}
          onCheckedChange={(value) => setValue("keepSession", Boolean(value))}
        />
        <Label htmlFor="keepSession">Mantener la sesión iniciada</Label>
        {errors.keepSession && (
          <span className="text-xs text-red-500">{errors.keepSession.message}</span>
        )}
      </div>
      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full"
        color="red"
      >
        {isSubmitting ? "Iniciando..." : "Iniciar Sesión"}
      </Button>
    </form>
  );
}
