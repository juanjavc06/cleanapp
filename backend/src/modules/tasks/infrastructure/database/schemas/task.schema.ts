import { Schema } from 'mongoose'

export const TaskSchema = new Schema(
  {
    key: { type: String, required: true },
    name: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'queued', 'processing', 'completed', 'failed'],
      default: 'pending',
    },
    payload: { type: Object },
    result: { type: Object, default: null },
    error: { type: String, default: null },
  },
  {
    timestamps: true,
  },
)
