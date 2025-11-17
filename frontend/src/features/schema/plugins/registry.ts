/**
 * Plugin Registry: almacena y resuelve plugins por FieldType.
 *
 * Flow:
 * - En bootstrap se registran plugins (text, select, ...).
 * - SchemaTable pide el plugin para cada field.type y renderiza según corresponda.
 */
import type { FieldType } from '../models/field-types';
import type { FieldPlugin } from './base-field.plugin';

const registry = new Map<FieldType, FieldPlugin>();

export const registerPlugin = (plugin: FieldPlugin) => {
  registry.set(plugin.type, plugin);
};

export const getPlugin = (type: FieldType) => {
  const p = registry.get(type);
  if (!p) throw new Error(`No plugin registered for type ${type}`);
  return p;
};

export const getPluginOrNull = (type: FieldType) => registry.get(type) ?? null;
