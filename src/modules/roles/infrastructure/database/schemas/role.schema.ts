
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

import { PermissionSchemaClass } from './permission.schema';

@Schema()
export class RoleSchemaClass {
  @Prop({ required: true }) name: string;
  @Prop() description?: string;
  @Prop() editable?: boolean;
  @Prop() type?: number;
  @Prop({ type: [PermissionSchemaClass] }) permissions?: PermissionSchemaClass[];
}

export type RoleDocument = RoleSchemaClass & Document;
export const RoleSchema = SchemaFactory.createForClass(RoleSchemaClass);


// import { Schema } from 'mongoose';
// import { PermissionSchema } from './permission.schema';

// export const RoleSchema = new Schema({
//   name: { type: String, required: true, unique: true },
//   description: { type: String },
//   editable: { type: Boolean, default: true },
//   permissions: [PermissionSchema],
// }, {
//   timestamps: true,
// });
