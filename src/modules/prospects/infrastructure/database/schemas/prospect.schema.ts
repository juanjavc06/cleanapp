import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class ProspectSchemaClass {
  @Prop({ required: true })
  name: string;

  @Prop({ type: Object, default: {} })
  fields: Record<string, unknown>;
}

export type ProspectDocument = ProspectSchemaClass & Document;
export const ProspectSchema = SchemaFactory.createForClass(ProspectSchemaClass);
