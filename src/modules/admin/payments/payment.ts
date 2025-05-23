{
    tenantId: String,
    suscripcionId: mongoose.ObjectId,
    monto: Number,
    metodo: String,
    estado: { type: String, enum: ['pendiente', 'pagado', 'fallido'] },
    fechaPago: Date
  }
  