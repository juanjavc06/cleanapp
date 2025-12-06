import { Schema } from 'mongoose'

export const ServiceSchema = new Schema(
  {
    categoryId: { type: String, required: true, index: true },
    key: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    basePrice: { type: Number, required: true },
    durationMinutes: { type: Number, required: true },
    extras: [{ key: String, name: String, price: Number }],
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
)
