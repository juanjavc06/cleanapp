import { Schema } from 'mongoose'

export const OrderSchema = new Schema(
  {
    clientId: { type: String, required: true, index: true },
    agentId: { type: String, index: true },
    serviceId: { type: String, required: true, index: true },
    schedule: {
      start: { type: Date, required: true },
      end: { type: Date },
    },
    location: {
      address: String,
      lat: Number,
      lng: Number,
    },
    price: {
      base: { type: Number, required: true },
      extras: [{ key: String, price: Number }],
      total: { type: Number, required: true },
    },
    status: { type: String, required: true, index: true },
    notes: { type: String },
  },
  { timestamps: true },
)
