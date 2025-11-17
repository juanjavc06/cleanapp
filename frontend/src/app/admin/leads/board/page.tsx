"use client";

import { useMemo, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ChevronDown, MoreHorizontal, Upload, Download, Plus, Filter, SlidersHorizontal } from "lucide-react";

type CardItem = {
  id: string;
  title: string;
  subtitle?: string;
  amount: string;
  tags?: { label: string; tone?: "default" | "secondary" }[];
  meta?: string;
};

type Column = {
  id: string;
  title: string;
  color?: string;
  items: CardItem[];
  total?: string;
};

export default function LeadsBoardPage() {
  const [cookieProjectId, setCookieProjectId] = useState<string | null>(null);
  useEffect(() => {
    try {
      const m = document.cookie.match(/(?:^|; )lc_project=([^;]+)/);
      setCookieProjectId(m ? decodeURIComponent(m[1]) : null);
    } catch {
      setCookieProjectId(null);
    }
  }, []);
  const columns = useMemo<Column[]>(
    () => [
      {
        id: "new-1",
        title: "Nuevas",
        color: "#8B5CF6",
        total: "$ 450,000.00",
        items: Array.from({ length: 6 }).map((_, i) => ({
          id: `n-${i + 1}`,
          title: "Empresa Ejemplo - Diseño de Sitio",
          subtitle: "",
          amount: "$ 40,000.00",
          tags: [
            { label: "Servicio" },
            { label: "Interno", tone: "secondary" },
          ],
          meta: "Enviar cotización de Productos  •  3 nov",
        })),
      },
      {
        id: "new-2",
        title: "Nuevas",
        color: "#8B5CF6",
        total: "$ 450,000.00",
        items: Array.from({ length: 6 }).map((_, i) => ({
          id: `b-${i + 1}`,
          title: "Empresa Ejemplo - Diseño de Sitio",
          amount: "$ 40,000.00",
          tags: [
            { label: "Servicio" },
            { label: "Interno", tone: "secondary" },
          ],
          meta: "Enviar cotización de Productos  •  3 nov",
        })),
      },
      {
        id: "new-3",
        title: "Nuevas",
        color: "#8B5CF6",
        total: "$ 450,000.00",
        items: Array.from({ length: 6 }).map((_, i) => ({
          id: `c-${i + 1}`,
          title: "Empresa Ejemplo - Diseño de Sitio",
          amount: "$ 40,000.00",
          tags: [
            { label: "Servicio" },
            { label: "Interno", tone: "secondary" },
          ],
          meta: "Enviar cotización de Productos  •  3 nov",
        })),
      },
      {
        id: "new-4",
        title: "Nuevas",
        color: "#8B5CF6",
        total: "$ 450,000.00",
        items: Array.from({ length: 6 }).map((_, i) => ({
          id: `d-${i + 1}`,
          title: "Empresa Ejemplo - Diseño de Sitio",
          amount: "$ 40,000.00",
          tags: [
            { label: "Servicio" },
            { label: "Interno", tone: "secondary" },
          ],
          meta: "Enviar cotización de Productos  •  3 nov",
        })),
      },
    ],
    []
  );

  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="text-xs text-muted-foreground">cookie lc_project: {cookieProjectId ?? '(none)'}</div>
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">Leads</h1>
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">100 registros</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="destructive" size="sm" className="gap-2"><MoreHorizontal className="h-4 w-4" /> Acciones</Button>
          <Button variant="destructive" size="sm" className="gap-2"><Upload className="h-4 w-4" /> Importar</Button>
          <Button variant="destructive" size="sm" className="gap-2"><Download className="h-4 w-4" /> Exportar</Button>
          <Button variant="destructive" size="sm" className="gap-2"><Plus className="h-4 w-4" /> Crear un Contacto</Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="destructive">Cancelado</Badge>
        <Badge className="bg-fuchsia-600 text-white hover:bg-fuchsia-700">Nuevo</Badge>
        <Badge className="bg-blue-600 text-white hover:bg-blue-700">En Venta</Badge>
        <Badge className="bg-emerald-600 text-white hover:bg-emerald-700">Vendido</Badge>
        <Badge className="bg-cyan-600 text-white hover:bg-cyan-700">En Proceso</Badge>
        <Separator orientation="vertical" className="mx-2 h-6" />
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Button variant="outline" size="sm">Asignar a Vendedor</Button>
          <Button variant="outline" size="sm">Edición Múltiple</Button>
          <Button variant="outline" size="sm">Etiquetas</Button>
          <Button variant="outline" size="sm">Eliminar</Button>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Input placeholder="Buscar" className="max-w-sm" />
          <Button variant="outline" size="icon"><Plus className="h-4 w-4" /></Button>
          <Button variant="outline" size="icon"><SlidersHorizontal className="h-4 w-4" /></Button>
          <Button variant="outline" size="icon"><Filter className="h-4 w-4" /></Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {columns.map((col) => (
          <div key={col.id} className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="border-2" style={{ borderColor: col.color }}>{" "}</Badge>
                <span className="font-medium">{col.title}</span>
              </div>
              <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
            </div>
            <Separator className="h-1" style={{ backgroundColor: col.color }} />

            <div className="flex flex-col gap-3">
              {col.items.map((item) => (
                <Card key={item.id} className="p-3 hover:shadow-sm">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="font-medium leading-tight">{item.title}</div>
                      {item.subtitle && (
                        <div className="text-sm text-muted-foreground">{item.subtitle}</div>
                      )}
                    </div>
                    <div className="text-right font-semibold">{item.amount}</div>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    {item.tags?.map((t, idx) => (
                      <Badge key={idx} variant={t.tone ?? "default"}>{t.label}</Badge>
                    ))}
                  </div>
                  {item.meta && (
                    <div className="mt-2 text-xs text-muted-foreground">{item.meta}</div>
                  )}
                </Card>
              ))}
            </div>

            <div className="rounded-md border p-3 text-sm font-medium">
              {col.total}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
