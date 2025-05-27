
import { getStorage } from "../../core/storage/storage.factory.js";
import Archivo from "./archivos.model.js";

export async function subirArchivo(tenantId, file) {
  const storage = getStorage();
  const path = `${tenantId}/${Date.now()}-${file.originalname}`;

  const url = await storage.upload(file.buffer, path, file.mimetype);

  const nuevoArchivo = await Archivo.create({
    tenantId,
    nombreOriginal: file.originalname,
    tipo: file.mimetype,
    url,
    pathInterno: path,
  });

  return nuevoArchivo;
}

export async function eliminarArchivo(idArchivo) {
  const archivo = await Archivo.findById(idArchivo);
  if (!archivo) throw new Error("Archivo no encontrado");

  const storage = getStorage();
  await storage.delete(archivo.pathInterno);

  await archivo.remove();
}
