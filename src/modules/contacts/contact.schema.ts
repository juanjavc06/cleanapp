

import { z } from 'zod';


export const ContactSchema = z.object({

    nombre: z.string({message: "El nombre es requerido"}),

    telefono: z.string().optional(),

    email: z.string().optional(),

    espacio_id: z.string({message: "El espacio es requerido"}),

    asignado_a: z.string().optional(),

    estatus_id: z.string().optional(),

    propiedades: z.array(z.object({
        campo_id: z.string(),
        valor: z.string()
    })).optional(),
})