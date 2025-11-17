import { Schema } from 'mongoose'

export const ProjectCategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String },
    viewType: { type: String, enum: ['marketing', 'ecommerce', 'portfolio', 'landing', 'blog', 'saas', 'custom'], default: 'marketing' },
    templateProjectId: { type: String },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
)
