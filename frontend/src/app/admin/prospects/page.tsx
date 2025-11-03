"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MoreHorizontal, ChevronDown, Upload, Download, Plus, Filter, SlidersHorizontal } from "lucide-react";

export default function ProspectsPage() {
  const [selected, setSelected] = useState<string[]>([]);

  const rows = [
    {
      id: "1",
      order: 4,
      name: "Ahmad Rosser",
      phone: "5684236527",
      status: "Paid",
      amount1: "$70.00",
      amount2: "$270.00",
      amount3: "$500.00",
      state: "Active",
      highlight: true,
    },
    {
      id: "2",
      order: 4,
      name: "Leo Stanton",
      phone: "5544234529",
      status: "Inactive",
      amount1: "$70.00",
      amount2: "$400.00",
      amount3: "$500.00",
      state: "Inactive",
      highlight: false,
    },
    {
      id: "3",
      order: 4,
      name: "Lax Stanton",
      phone: "5544234529",
      status: "Inactive",
      amount1: "$70.00",
      amount2: "$400.00",
      amount3: "$500.00",
      state: "Inactive",
      highlight: false,
    },
  ];

  const toggleAll = (checked: boolean) => {
    setSelected(checked ? rows.map((r) => r.id) : []);
  };

  const toggleOne = (id: string, checked: boolean | string) => {
    setSelected((prev) => (checked ? [...new Set([...prev, id])] : prev.filter((x) => x !== id)));
  };

  return (
    <div className="flex flex-col gap-5 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">Prospectos</h1>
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

      {/* Quick filters row */}
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="destructive">Cancelado</Badge>
        <Badge className="bg-blue-600 text-white hover:bg-blue-700">En Venta</Badge>
        <Badge className="bg-emerald-600 text-white hover:bg-emerald-700">Vendido</Badge>
        <Badge className="bg-cyan-600 text-white hover:bg-cyan-700">En Proceso</Badge>
        <Separator orientation="vertical" className="mx-2 h-6" />
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <button className="hover:text-foreground">Origen</button>
          <button className="hover:text-foreground">Fecha de Creación</button>
          <button className="hover:text-foreground">Última Actividad</button>
          <button className="hover:text-foreground">Asignar a Vendedor</button>
          <button className="hover:text-foreground">Edición Múltiple</button>
          <button className="hover:text-foreground">Eliminar</button>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="icon"><Plus className="h-4 w-4" /></Button>
          <Button variant="outline" size="icon"><SlidersHorizontal className="h-4 w-4" /></Button>
          <Button variant="outline" size="icon"><Filter className="h-4 w-4" /></Button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox
                  checked={selected.length === rows.length}
                  onCheckedChange={(c) => toggleAll(Boolean(c))}
                  aria-label="Select all"
                />
              </TableHead>
              <TableHead className="w-16">#</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Teléfono</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Total 1</TableHead>
              <TableHead className="text-right">Total 2</TableHead>
              <TableHead className="text-right">Total 3</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id} className={r.highlight ? "bg-muted/40" : undefined}>
                <TableCell>
                  <Checkbox
                    checked={selected.includes(r.id)}
                    onCheckedChange={(c) => toggleOne(r.id, c)}
                    aria-label={`Select ${r.name}`}
                  />
                </TableCell>
                <TableCell className="text-muted-foreground">{r.order}</TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium leading-tight">{r.name}</span>
                    <span className="text-xs text-muted-foreground">{r.phone}</span>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">{r.phone}</TableCell>
                <TableCell>
                  <Badge variant={r.status === "Paid" ? "default" : "secondary"}>{r.status}</Badge>
                </TableCell>
                <TableCell className="text-right">{r.amount1}</TableCell>
                <TableCell className="text-right text-emerald-600 font-semibold">{r.amount2}</TableCell>
                <TableCell className="text-right">{r.amount3}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
