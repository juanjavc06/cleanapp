"use client";

import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Mail, Phone, Globe, MapPin, MoreHorizontal, ChevronRight } from "lucide-react";
import { useState } from "react";

export default function ProspectDetailsPage() {
  const rows = Array.from({ length: 5 }).map((_, i) => ({
    id: i + 1,
    name: "Leo Stanton",
    phone: "5684236529",
    email: "leo@example.com",
  }));

  return (
    <div className="flex gap-4 p-6">
      {/* Left rail */}
      <aside className="w-72 shrink-0 space-y-4">
        <button className="text-sm text-orange-600 flex items-center gap-2">
          <ChevronRight className="h-4 w-4" /> Regresar a los leads
        </button>

        <Card className="p-4 space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative h-12 w-12 overflow-hidden rounded-full bg-muted">
              <Image alt="avatar" src="/avatar.png" fill className="object-cover" />
            </div>
            <div>
              <div className="font-semibold leading-tight">Jose Antonio Mendoni</div>
              <div className="text-xs text-muted-foreground">CEO, Conferencista</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">Chat</Badge>
            <Badge variant="secondary">Nota</Badge>
            <Badge variant="secondary">Evento</Badge>
            <Badge variant="secondary">Alerta</Badge>
            <Badge variant="secondary">Correo</Badge>
            <Badge variant="secondary">Más</Badge>
          </div>

          <Separator />
          <div className="space-y-3 text-sm">
            <div className="font-medium">Detalles del Contacto</div>
            <div className="grid grid-cols-1 gap-2">
              <Line label="Nombre del Contacto" value="Jose Antonio" />
              <Line label="Nombre de la Empresa" value="Throwcode" />
              <Line label="Ciudad" value="Tijuana" />
              <Line label="Estado" value="Baja California" />
              <Line label="País" value="México" />
              <Line label="Dirección" value="174 San Ysidro Boulevard, Carencia" />
            </div>
            <Separator />
            <div className="space-y-2">
              <Inline icon={<Mail className="h-4 w-4" />} label="Correo Electrónico" value="mendoni@acme.co" />
              <Inline icon={<Phone className="h-4 w-4" />} label="Teléfono" value="+52 (664) 794 74 39" />
              <Inline icon={<Globe className="h-4 w-4" />} label="Sitio Web" value="https://throwcode.dev" />
              <Inline icon={<MapPin className="h-4 w-4" />} label="Vendedor" value="Luisa Hall" />
            </div>
          </div>
        </Card>
      </aside>

      {/* Center content */}
      <section className="flex-1 space-y-4">
        <DataTable rows={rows} />
      </section>

      {/* Right rail */}
      <aside className="w-80 shrink-0">
        <Card className="p-4 space-y-4">
          <div className="font-semibold">Últimas Actualizaciones</div>
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-full bg-muted" />
                <div className="space-y-1 text-sm">
                  <div>
                    <span className="font-medium">Jose</span> envió el contacto al archivo
                  </div>
                  <div className="text-xs text-muted-foreground">Ayer a las 10:12 AM</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </aside>
    </div>
  );
}

function TabsLocal({ rows }: { rows: Array<{ id: number; name: string; phone: string; email: string }> }) {
  const [active, setActive] = useState<"inicio" | "negocios" | "contactos" | "empresas" | "notas" | "chat">("inicio");

  return (
    <div className="space-y-4">
      <div className="flex w-full gap-2 overflow-x-auto">
        {([
          { key: "inicio", label: "Inicio" },
          { key: "negocios", label: "Negocios" },
          { key: "contactos", label: "Contactos" },
          { key: "empresas", label: "Empresas" },
          { key: "notas", label: "Notas" },
          { key: "chat", label: "Chat" },
        ] as const).map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActive(key)}
            className={`rounded-md px-3 py-2 text-sm ${active === key ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {active === "inicio" && (
        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <div className="font-semibold">Negocios</div>
            <DataTable rows={rows} />
          </Card>
          <Card className="p-4 space-y-3">
            <div className="font-semibold">Empresas</div>
            <DataTable rows={rows} />
          </Card>
        </div>
      )}

      {active === "negocios" && (
        <Card className="p-4 space-y-3">
          <DataTable rows={rows} />
        </Card>
      )}

      {active === "contactos" && (
        <Card className="p-4 space-y-3">
          <DataTable rows={rows} />
        </Card>
      )}
    </div>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function Inline({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">{icon}</span>
      <span className="text-muted-foreground w-40">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function DataTable({ rows }: { rows: Array<{ id: number; name: string; phone: string; email: string }> }) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Correo Electrónico</TableHead>
            <TableHead>Teléfono</TableHead>
            <TableHead className="w-10 text-right">
              <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.id}>
              <TableCell className="font-medium">{r.name}</TableCell>
              <TableCell className="text-muted-foreground">{r.email}</TableCell>
              <TableCell className="text-muted-foreground">{r.phone}</TableCell>
              <TableCell className="text-right">
                <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
