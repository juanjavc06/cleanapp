"use client";

import { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X } from "lucide-react";

type ColumnsModalProps = {
  trigger: React.ReactNode;
  value: string[];
  pinned: string;
  onApply: (next: { selected: string[]; pinned: string }) => void;
};

export function ColumnsModal({ trigger, value, pinned, onApply }: ColumnsModalProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedCols, setSelectedCols] = useState<string[]>(value);
  const [pinnedLocal, setPinnedLocal] = useState<string>(pinned);

  const allColumns = useMemo(
    () => [
      { key: "order", label: "#" },
      { key: "name", label: "Nombre" },
      { key: "phone", label: "Teléfono" },
      { key: "status", label: "Estado" },
      { key: "amount1", label: "Total 1" },
      { key: "amount2", label: "Total 2" },
      { key: "amount3", label: "Total 3" },
      { key: "owner", label: "Propietario" },
      { key: "last_contact", label: "Último contacto" },
      { key: "relation", label: "Naturaleza de la relación" },
      { key: "instagram", label: "Cuenta de Instagram" },
    ],
    []
  );

  function handleOpenChange(next: boolean) {
    if (next) {
      setSelectedCols(value);
      setPinnedLocal(pinned);
    }
    setOpen(next);
  }

  function apply() {
    onApply({ selected: selectedCols, pinned: pinnedLocal });
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Elige qué columnas ver</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-3">
            <Input placeholder="Buscar columnas..." value={query} onChange={(e) => setQuery(e.target.value)} />
            <div className="text-xs font-medium text-muted-foreground">ASOCIACIONES</div>
            <div className="max-h-72 overflow-auto rounded-md border p-3 space-y-2">
              {allColumns
                .filter((c) => c.label.toLowerCase().includes(query.toLowerCase()))
                .map((c) => (
                  <label key={c.key} className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={selectedCols.includes(c.key)}
                      onCheckedChange={(v) =>
                        setSelectedCols((prev) => (v ? Array.from(new Set([...prev, c.key])) : prev.filter((k) => k !== c.key)))
                      }
                    />
                    <span>{c.label}</span>
                  </label>
                ))}
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium">Columnas seleccionadas ({selectedCols.length})</div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Columnas inmovilizadas</span>
                <Select value={pinnedLocal} onValueChange={setPinnedLocal}>
                  <SelectTrigger className="w-20"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 6 }).map((_, i) => (
                      <SelectItem key={i} value={String(i)}>{i}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="max-h-72 overflow-auto rounded-md border p-3 space-y-2">
              {selectedCols.map((k) => {
                const col = allColumns.find((c) => c.key === k);
                if (!col) return null;
                return (
                  <div key={k} className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
                    <span>{col.label}</span>
                    <button
                      className="text-muted-foreground hover:text-foreground"
                      onClick={() => setSelectedCols((prev) => prev.filter((x) => x !== k))}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <DialogFooter>
          <div className="flex w-full items-center justify-between">
            <button className="text-sm text-red-600" onClick={() => setSelectedCols([])}>Eliminar todas las columnas</button>
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
              <Button onClick={apply}>Aplicar</Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
