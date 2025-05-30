

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ _id: false })
export class PermissionSchemaClass {
  @Prop() name: string;
  @Prop() title: string;
  @Prop() description?: string;
  @Prop({ type: [String] }) required: string[];
  @Prop() editable?: boolean;
  @Prop() type?: number;
  @Prop({ type: [Object] }) permissions?: PermissionSchemaClass[];
}
