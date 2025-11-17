/**
 * Field types and sort modes used by the Schema‑Driven UI.
 *
 * Flow context:
 * - Backend sirve un EntitySchema -> Frontend construye UI.
 * - Cada campo tiene un type (ver enum) que se resuelve a un plugin de render/filters.
 * - sortMode ayuda a mapear ordenamientos al backend.
 */
export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'boolean'
  | 'date'
  | 'select'
  | 'multiselect'
  | 'relation'
  | 'file';

export type SortMode = 'none' | 'text' | 'numeric' | 'date' | 'boolean';
