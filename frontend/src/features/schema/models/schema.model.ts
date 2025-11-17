/**
 * Modelos del Schema‑Driven UI
 *
 * Flow (alto nivel):
 * 1) Backend expone un EntitySchema (por entidad: lead/account/etc.).
 * 2) Frontend consume el schema y construye columnas/form/filtros usando plugins por tipo de campo.
 * 3) La tabla usa visibility.inTable para decidir columnas visibles.
 * 4) sortMode y serverCapabilities ayudan a mapear orden/filtrado al backend.
 */
import type { FieldType, SortMode } from './field-types';

export type FieldVisibility = {
  inTable: boolean;
  inForm: boolean;
  inFilters: boolean;
};

export type FieldValidation = {
  required?: boolean;
  min?: number;
  max?: number;
  regex?: string;
};

export type FieldOption = {
  label: string;
  value: string;
  color?: string;
};

export type RelationConfig = {
  target: string; // collection name
  displayField?: string;
  multi?: boolean;
};

export type FieldSchema = {
  id: string;
  label: string;
  type: FieldType;
  visibility: FieldVisibility;
  validation?: FieldValidation;
  options?: FieldOption[];
  relation?: RelationConfig;
  sortMode?: SortMode;
  width?: number | 'auto';
  meta?: Record<string, unknown>;
};

export type EntitySchema = {
  entity: string;
  version: number;
  displayName: string;
  fields: FieldSchema[];
  defaultView?: {
    columns: string[];
    sort?: { fieldId: string; direction: 'asc' | 'desc' };
  };
  taxonomies?: string[];
};
