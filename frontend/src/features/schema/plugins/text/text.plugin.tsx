/**
 * TextFieldPlugin: renderiza valores de texto en tabla/form y define capacidades para orden/filtrado.
 *
 * Flow:
 * - Registry resuelve este plugin cuando field.type === 'text'.
 * - buildColumn define la columna; renderCell cómo se muestra el valor.
 */
import React from 'react';
import type { FieldPlugin } from '../base-field.plugin';

export const TextFieldPlugin: FieldPlugin = {
  type: 'text',
  buildColumn: (field) => ({
    id: field.id,
    header: field.label,
    accessorKey: field.id,
    enableSorting: true,
  }),
  renderCell: ({ value }) => <span className="truncate">{String(value ?? '')}</span>,
  serverCapabilities: { sortable: true, filterable: true, sortMode: 'text' },
};

export default TextFieldPlugin;
