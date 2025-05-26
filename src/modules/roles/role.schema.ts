import { z } from 'zod';

/**
 * Permiso recursivo
 */
export const PermissionSchema: z.ZodType<any> = z.lazy(() =>
  z.object({
    name: z.string().min(1, 'El nombre es obligatorio'),
    title: z.string().min(1, 'El título es obligatorio'),
    description: z.string().optional(),
    type: z.number().optional().default(1),     // tipo de permiso
    editable: z.boolean().optional().default(true),
    required: z.array(z.string()).optional().default([]),
    permissions: z.array(PermissionSchema).optional().default([]),
  })
);

/**
 * Crear rol
 */
export const RoleSchema = z.object({
  name: z.string().min(1, 'El nombre del rol es obligatorio'),
  description: z.string().optional().nullable(),
  editable: z.boolean().optional(),
  permissions: z.array(PermissionSchema).optional().default([]),
});

/**
 * Actualizar rol (todos opcionales)
 */
// export const RoleUpdateSchema = RoleCreateSchema.partial().extend({
//   _id: z.string().min(1).optional()
// });