import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class FieldTemplateSchemaClass {
  @Prop({ required: true })
  name: string;

  @Prop({ type: [Types.ObjectId], ref: 'ProspectField' })
  fieldIds: Types.ObjectId[];
}

export type FieldTemplateDocument = FieldTemplateSchemaClass & Document;
export const FieldTemplateSchema = SchemaFactory.createForClass(FieldTemplateSchemaClass);
