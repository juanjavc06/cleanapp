
import mongoose from "mongoose";

const archivoSchema = new mongoose.Schema({
  tenantId: { type: String, required: true },
  nombreOriginal: String,
  tipo: String,
  url: String,
  pathInterno: String,
  creadoEn: { type: Date, default: Date.now }
});

export default mongoose.model("Archivo", archivoSchema);
