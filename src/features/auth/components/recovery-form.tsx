"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { recovery } from "../services/auth.service";
import type { RecoveryPasswordDto } from "../dtos/recovery-password.dto";

const schema = z.object({
  email: z.string().email({ message: "Correo inválido" }),
});

type FormData = z.infer<typeof schema>;

export function RecoveryForm() {
  const {
    register: registerInput,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    try {
      await recovery(data as RecoveryPasswordDto);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-sm mx-auto">
      {/* <div className="flex justify-center">
        <img src="/logo.svg" alt="Logo" className="w-40 w-auto mb-6" />
      </div> */}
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
      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Enviando..." : "Enviar"}
      </Button>
    </form>
  );
}
