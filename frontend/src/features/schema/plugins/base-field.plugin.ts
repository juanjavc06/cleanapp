/**
 * FieldPlugin: contrato para plugins de tipo de campo.
 *
 * Flow:
 * - SchemaTable recorre schema.fields y obtiene el plugin por field.type.
 * - El plugin define cómo construir columnas, celdas, filtros y serializar valores.
 * - serverCapabilities comunica al backend cómo ordenar/filtrar ese tipo.
 */
import type { ColumnDef } from '@tanstack/react-table';
import type { FieldSchema } from '../models/schema.model';
import type { FieldType, SortMode } from '../models/field-types';
import React from 'react';

export type FieldRenderProps<T = any> = {
  value: T;
  row: Record<string, any>;
  field: FieldSchema;
};

export type FilterRenderProps = {
  value: any;
  onChange: (v: any) => void;
  field: FieldSchema;
};

export type SerializeContext = {
  direction: 'toServer' | 'fromServer';
};

export interface FieldPlugin {
  type: FieldType;
  buildColumn: (field: FieldSchema) => ColumnDef<any, unknown>;
  renderCell?: (props: FieldRenderProps) => React.ReactNode;
  renderForm?: (props: { field: FieldSchema; name: string }) => React.ReactNode;
  renderFilter?: (props: FilterRenderProps) => React.ReactNode;
  serialize?: (value: any, ctx: SerializeContext) => any;
  serverCapabilities?: { sortable: boolean; filterable: boolean; sortMode?: SortMode };
}
