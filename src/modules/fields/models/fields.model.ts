import mongoose, { Schema } from "mongoose";

const CampoPersonalizadoSchema = new Schema({
    nombre: {
        type: String,
        required: true
    },
    clave: {
        type: String,
        required: true
    }, // Ej. "telefono_alternativo"
    tipo: {
      type: String,
      enum: [
        'texto_corto',
        'texto_largo',
        'texto_enriquecido',
        'telefono',
        'numero',
        'fecha',
        'fecha_hora',
        'checkbox',
        'checkbox_multiple',
        'radio',
        'dropdown',
        'calculo',
        'acumulacion',
        'calificacion',
        'sincronizacion'
      ],
      required: true
    },
    opciones: [
        String
    ], // para dropdown, radio o checkbox_multiple
    espacio_id: { type: Schema.Types.ObjectId, ref: 'espacios', required: true },
    requerido: { type: Boolean, default: false },
    orden: { type: Number, default: 0 },
  }, { timestamps: true });
  
  export default mongoose.model('campos_personalizados', CampoPersonalizadoSchema);
  