import { randomUUID } from 'crypto';
import path from 'path';

export function generateUUIDName(originalName: string): { key: string, originalName: string } {
  const ext = path.extname(originalName);
  const key = `${randomUUID()}${ext}`;
  return { key, originalName };
}