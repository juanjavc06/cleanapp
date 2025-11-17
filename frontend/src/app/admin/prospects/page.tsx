"use client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import ProspectsHeader from "@/features/prospects/components/ProspectsHeader";
import ProspectsQuickFilters from "@/features/prospects/components/ProspectsQuickFilters";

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
      <ProspectsHeader />
      <ProspectsQuickFilters />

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
