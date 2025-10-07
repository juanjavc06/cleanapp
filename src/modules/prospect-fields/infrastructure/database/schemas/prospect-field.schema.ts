import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { FieldType } from '../../../application/enums/field-type.enum';

@Schema({ timestamps: true })
export class ProspectFieldSchemaClass {
  @Prop({ required: true })
  name: string;

  @Prop({ enum: FieldType })
  type: FieldType;

  @Prop()
  label?: string;
}

export type ProspectFieldDocument = ProspectFieldSchemaClass & Document;
export const ProspectFieldSchema = SchemaFactory.createForClass(ProspectFieldSchemaClass);
