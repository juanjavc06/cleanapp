import {z } from "zod";

export const SpaceSchema = z.object({
    nombre: z.string(),
    descripcion: z.string().optional(),
    usuarios: z.array(z.string()).optional(),
})

export type SpaceAttrs = z.infer<typeof SpaceSchema>

// export const SpaceSchemaDB = SpaceSchema.extend({
//     _id: z.string(),
//     createdAt: z.date(),
//     updatedAt: z.date(),
// })

// export type SpaceDoc = z.infer<typeof SpaceSchemaDB>
