import { Schema } from 'mongoose';

const PermissionSchemaCompile = new Schema({
  name: { type: String, required: true, },
  title: { 
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  required: {
    type: [String],
    default: [],
  },
  editable: {
    type: Boolean,
    default: true,
  },
  type: {
    type: Number,
    default: 1,
  },
  permissions: [], // se define después con Schema.add()
}, {
  _id: false,
  timestamps: false,
});

PermissionSchemaCompile.add({
  permissions: [PermissionSchemaCompile] // recursividad
});

export const PermissionSchema = PermissionSchemaCompile;