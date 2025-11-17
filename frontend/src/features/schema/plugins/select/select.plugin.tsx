/**
 * SelectFieldPlugin: renderiza valores discretos (options) con badge y soporta orden/filtrado como texto.
 *
 * Flow:
 * - Registry resuelve este plugin cuando field.type === 'select'.
 * - Busca la opción por value y la muestra con estilo (color opcional proveniente del schema).
 */
import React from 'react';
import type { FieldPlugin } from '../base-field.plugin';
import { Badge } from '@/components/ui/badge';

export const SelectFieldPlugin: FieldPlugin = {
  type: 'select',
  buildColumn: (field) => ({
    id: field.id,
    header: field.label,
    accessorKey: field.id,
    enableSorting: true,
  }),
  renderCell: ({ value, field }) => {
    const opt = field.options?.find((o) => o.value === value);
    if (!opt) return <span>-</span>;
    const className = opt.color ? `bg-${opt.color}-600 text-white` : '';
    return <Badge className={className}>{opt.label}</Badge>;
  },
  serverCapabilities: { sortable: true, filterable: true, sortMode: 'text' },
};

export default SelectFieldPlugin;
