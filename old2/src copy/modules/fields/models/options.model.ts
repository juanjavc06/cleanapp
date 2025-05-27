const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const OpcionCampoSchema = new Schema({
  valor: { type: String, required: true }, // Ej: "Facebook"
  etiqueta: { type: String, required: true }, // Ej: "Facebook Ads"
  orden: { type: Number, default: 0 },
  activo: { type: Boolean, default: true }
}, { _id: false }); // Embedded subdocument, no requiere ObjectId propio

module.exports = OpcionCampoSchema;
