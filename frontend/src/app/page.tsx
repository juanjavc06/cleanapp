import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="min-h-screen w-full bg-background">
      <section className="mx-auto max-w-4xl px-6 py-20 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">Jappy</h1>
        <p className="mt-4 text-muted-foreground text-lg">
          Plataforma para gestionar clientes, cuentas y proyectos con una UI modular y dinámica.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link href="/admin/customers">
            <Button size="lg">Ir a Clientes</Button>
          </Link>
          <Link href="/auth/login">
            <Button variant="outline" size="lg">Iniciar sesión</Button>
          </Link>
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-6 pb-20 grid gap-6 sm:grid-cols-3">
        <div className="rounded-lg border p-6 text-left">
          <h3 className="font-semibold">Schema‑Driven UI</h3>
          <p className="mt-2 text-sm text-muted-foreground">Campos y vistas configurables, sin tocar código.</p>
        </div>
        <div className="rounded-lg border p-6 text-left">
          <h3 className="font-semibold">Plugins de Campos</h3>
          <p className="mt-2 text-sm text-muted-foreground">Render, filtros y formularios por tipo (text, select, date...).</p>
        </div>
        <div className="rounded-lg border p-6 text-left">
          <h3 className="font-semibold">Tagging y Taxonomías</h3>
          <p className="mt-2 text-sm text-muted-foreground">Facetas y etiquetas para segmentación potente.</p>
        </div>
      </section>
    </main>
  );
}
