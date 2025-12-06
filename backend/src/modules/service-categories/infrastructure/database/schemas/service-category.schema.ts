import { Schema } from 'mongoose'

export const ServiceCategorySchema = new Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    description: { type: String },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
)
