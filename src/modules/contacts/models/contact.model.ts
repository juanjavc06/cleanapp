import mongoose, { Schema, Types, model } from "mongoose"

import { tenantPlugin } from "../../../utils/tenantPlugin";

const { ObjectId } = Schema.Types;


// import { Schema, model, Document } from 'mongoose';

export interface ContactAttrs {
  uid: string;

  nombre?: string | null;
  telefono?: string | null;
  email?: string | null;

  espacio_id: Types.ObjectId;

  asignado_a?: Types.ObjectId[];

  estatus_id?: Types.ObjectId;

  propiedades?: {
    campo_id: Types.ObjectId;
    valor: any; 
    // o puedes tipar mejor si sabes qué tipos se permiten
  }[];

  adjuntos?: any[]; // o usar un tipo específico si lo tienes

  fecha_creacion?: Date;
}

export interface ContactDoc extends Document, ContactAttrs {}


export const ContactSchema = new Schema({
  // Identificador interno único
  uid: {
    type: String,
    required: true,
    unique: true,
    index: true,
    default: () => crypto.randomUUID()
  },

  // Nombre o "campo destacado" (puede venir de un campo personalizado también)
  nombre: {
    type: String,
    required: true
  },

  telefono: {
    type: String,
    default: null,
  },

  email: {
    type: String,
    default: null,
  },

  // Asociación principal
  espacio_id: {
    type: ObjectId,
    ref: 'espacios',
    required: true
  },

  // Asignación (puede ser nula)
  asignado_a: [{
    type: ObjectId,
    ref: 'usuarios'
  }],

  estatus_id: {
    type: ObjectId,
    ref: 'estatus'
  },

  // Campos personalizados (núcleo del modelo)
  propiedades: [{
    campo_id: { type: ObjectId, ref: 'campos_personalizados', required: true },
    valor: Schema.Types.Mixed
  }],

  // Archivos u otros
  // adjuntos: [{
  //   type: Schema.Types.Mixed
  // }],

  // fecha_creacion: {
  //   type: Date,
  //   default: Date.now
  // }
}, { timestamps: true });


// ContactSchema.plugin(tenantPlugin);

export default model<ContactDoc>('contacts', ContactSchema);
