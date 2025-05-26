import { Schema } from "mongoose";
// import { getSchemaTreePermission } from "..";

export type PermissionType = {
    name: string,
    title: string,
    description: string,
    required: string[],
    permissions: PermissionType[]
}

const PermissionTypeSchema = new Schema({

    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
    },

    /**
     * @description
     *  1 -> Tiene acceso a todos los proyectos
     *  2 -> Tiene acceso a una cantidad limitada de proyectos (debe seleccionarlos por usuario)
     */
    type: {
        type: Number,
        default: 1
    },

    editable: {
        type: Boolean,  
        default: true
    },

    permissions: []

}, {_id: false, timestamps: false})

PermissionTypeSchema.add({
    permissions: [PermissionTypeSchema]
})


export const PermissionSchema = PermissionTypeSchema 
export default PermissionSchema

