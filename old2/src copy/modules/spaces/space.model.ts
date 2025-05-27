import mongoose, { model, Schema, Types } from "mongoose";
import { tenantPlugin } from "../../utils/tenantPlugin";


export interface SpaceAttrs {
    nombre: string;
    descripcion: string;
    usuarios: Types.ObjectId[];
}

export const SpaceSchema = new Schema({
    nombre: {
        type: String, required: true
    },
    descripcion: {
        type: String
    },
    
    usuarios: [
        {
            type: Schema.Types.ObjectId,
            ref: 'usuarios'
        }
    ],
}, { timestamps: true });


export interface SpaceDoc extends Document, SpaceAttrs {};


export default model<SpaceDoc>('spaces', SpaceSchema);


