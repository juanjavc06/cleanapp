"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ChevronDown, Download, Filter, MoreHorizontal, Plus, SlidersHorizontal, Upload } from "lucide-react";
import type { Account } from "@/features/accounts/models/account.model";
import { AccountsController } from "@/features/accounts/controllers/accounts.controller";

export type LeadsTableClientProps = {
  initialItems: Account[];
  initialNextCursor: string | null;
  initialColumns: Array<{ key: string; label: string }>;
};

export default function LeadsTableClient({ initialItems, initialNextCursor, initialColumns }: LeadsTableClientProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [columns] = useState(initialColumns);
  const accountsCtrlRef = useRef<AccountsController | null>(null);
  const [items, setItems] = useState<Account[]>(initialItems);
  const [nextCursor, setNextCursor] = useState<string | null>(initialNextCursor);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // hydrate controller state so subsequent loadMore continues from server state
    const ctrl = new AccountsController();
    // prime internal state
    ctrl.items = initialItems;
    ctrl.nextCursor = initialNextCursor;
    accountsCtrlRef.current = ctrl;
  }, [initialItems, initialNextCursor]);

  const rows = useMemo(() => {
    return items.map((a, idx) => {
      const getVal = (key: string) => {
        if (key === "name") return a.name;
        const snap = a.snapshot?.find((s) => s.field_key === key);
        return snap?.value ?? "-";
      };
      return {
        id: a._id,
        order: idx + 1,
        values: columns.map((c) => ({ key: c.key, label: c.label, value: getVal(c.key) })),
      };
    });
  }, [items, columns]);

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
            <h1 className="text-2xl font-semibold tracking-tight">Leads</h1>
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">{items.length} registros (parcial)</p>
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
              {columns.map((c) => (
                <TableHead key={c.key}>{c.label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell>
                  <Checkbox
                    checked={selected.includes(r.id)}
                    onCheckedChange={(c) => toggleOne(r.id, c)}
                    aria-label={`Select row`}
                  />
                </TableCell>
                <TableCell className="text-muted-foreground">{r.order}</TableCell>
                {r.values.map((v) => (
                  <TableCell key={v.key}>{String(v.value ?? "-")}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex justify-center py-4">
        <Button
          variant="outline"
          onClick={async () => {
            if (!accountsCtrlRef.current) return;
            setLoading(true);
            const { items: newItems, nextCursor: next } = await accountsCtrlRef.current.loadMore(20);
            setItems(newItems);
            setNextCursor(next);
            setLoading(false);
          }}
          disabled={loading || !nextCursor}
        >
          {nextCursor ? (loading ? "Cargando..." : "Cargar más") : "No hay más registros"}
        </Button>
      </div>
    </div>
  );
}
