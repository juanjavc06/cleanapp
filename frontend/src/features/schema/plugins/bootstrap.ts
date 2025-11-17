/**
 * Bootstrap de plugins del Schema‑Driven UI.
 *
 * Flow:
 * - Se llama una sola vez (idempotente) antes de renderizar la tabla/form.
 * - Registra en el registry los plugins disponibles (text, select, ...).
 */
import { registerPlugin } from './registry';
import TextFieldPlugin from './text/text.plugin';
import SelectFieldPlugin from './select/select.plugin';

let _registered = false;

export function ensureSchemaPluginsRegistered() {
  if (_registered) return;
  registerPlugin(TextFieldPlugin);
  registerPlugin(SelectFieldPlugin);
  _registered = true;
}
