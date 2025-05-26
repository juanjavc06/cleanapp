import { model, Schema, Document } from "mongoose";


export interface DeviceAttrs {
    idUnico: string;
    modelo: string;
    fabricante: string;
    nombre: string;
    version: string;
    build: string;
    idioma: string;
    tokenDeRegistro: string;
    plataforma: string;
    esFisico: boolean;
    latitud: number;
    longitud: number;
}

export interface DeviceDoc extends Document, DeviceAttrs {
    toObject(): DeviceAttrs;
}

export const DeviceSchema = new Schema({
    idUnico: String,
    modelo: String,
    fabricante: String,
    nombre: String,
    version: String,
    build: String,
    idioma: String,
    tokenDeRegistro: String,
    plataforma: String,
    esFisico: Boolean,
    latitud: Number,
    longitud: Number,
})

export default model<DeviceDoc>('devices', DeviceSchema);