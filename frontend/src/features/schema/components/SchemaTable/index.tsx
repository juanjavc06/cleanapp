"use client";

/**
 * SchemaTable: renderiza una tabla basada en EntitySchema.
 *
 * Flow:
 * - ensureSchemaPluginsRegistered() registra plugins disponibles.
 * - visibleFields = schema.fields con visibility.inTable = true.
 * - Para cada fila/campo, resuelve el plugin por field.type y renderiza la celda.
 * - getValue soporta campos en root o dentro de row.custom[field.id].
 */
import React, { useMemo } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { EntitySchema, FieldSchema } from '../../models/schema.model';
import { ensureSchemaPluginsRegistered } from '../../plugins/bootstrap';
import { getPlugin } from '../../plugins/registry';

export type SchemaTableProps = {
  schema: EntitySchema;
  items: any[];
};

function getValue(row: any, field: FieldSchema) {
  // soporta tanto campos en root como en row.custom[field.id]
  if (row[field.id] !== undefined) return row[field.id];
  if (row.custom && row.custom[field.id] !== undefined) return row.custom[field.id];
  return undefined;
}

export default function SchemaTable({ schema, items }: SchemaTableProps) {
  ensureSchemaPluginsRegistered();

  const visibleFields = useMemo(
    () => schema.fields.filter((f) => f.visibility?.inTable),
    [schema.fields]
  );

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            {visibleFields.map((f) => (
              <TableHead key={f.id}>{f.label}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((row, idx) => (
            <TableRow key={row.id ?? row._id ?? idx}>
              {visibleFields.map((f) => {
                const plugin = getPlugin(f.type);
                const value = getValue(row, f);
                return (
                  <TableCell key={f.id}>
                    {plugin.renderCell ? plugin.renderCell({ value, row, field: f }) : String(value ?? '-')}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
