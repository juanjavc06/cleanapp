import { Schema } from 'mongoose';
import { PermissionSchema } from './permission.schema';

export const RoleSchema = new Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String },
  editable: { type: Boolean, default: true },
  permissions: [PermissionSchema],
}, {
  timestamps: true,
});
