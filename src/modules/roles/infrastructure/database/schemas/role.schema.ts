
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class RoleSchemaClass {
  @Prop({ required: true }) name: string;
  @Prop() description?: string;
  @Prop() editable?: boolean;
  @Prop() type?: number;
  @Prop({ type: [String] }) permissions?: string[];
}

export type RoleDocument = RoleSchemaClass & Document;
export const RoleSchema = SchemaFactory.createForClass(RoleSchemaClass);
