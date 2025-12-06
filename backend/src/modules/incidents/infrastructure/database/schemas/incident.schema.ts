import { Schema } from 'mongoose'

export const IncidentSchema = new Schema(
  {
    orderId: { type: String, required: true, index: true },
    reporterUserId: { type: String, required: true, index: true },
    type: { type: String, required: true, enum: ['delay','quality','no_show','other'], index: true },
    description: { type: String, required: true },
    status: { type: String, required: true, enum: ['open','in_review','resolved','closed'], default: 'open', index: true },
    resolutionNotes: { type: String },
  },
  { timestamps: true },
)
