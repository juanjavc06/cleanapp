{
    tenantId: String,
    paqueteId: mongoose.ObjectId,
    fechaInicio: Date,
    fechaFin: Date,
    estado: { type: String, enum: ['activa', 'expirada', 'cancelada'] },
    renovacionAutomatica: Boolean,
    metodoPago: String
  }
  