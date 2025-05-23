{
    tenantId: { type: String, required: true },
    razonSocial: String,
    contacto: String,
    correo: String,
    telefono: String,
    estatus: { type: String, enum: ['activo', 'suspendido', 'cancelado'], default: 'activo' },
    creadoEn: { type: Date, default: Date.now }
  }
  