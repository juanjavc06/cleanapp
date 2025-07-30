import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class CustomFieldSchemaClass {
  @Prop({ type: Types.ObjectId, ref: 'Prospect' })
  prospectId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'ProspectField' })
  fieldId: Types.ObjectId;

  @Prop({})
  value: any;
}

export type CustomFieldDocument = CustomFieldSchemaClass & Document;
export const CustomFieldSchema = SchemaFactory.createForClass(CustomFieldSchemaClass);
