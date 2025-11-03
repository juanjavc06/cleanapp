import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class FieldSchemaClass {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Project', required: true })
  project_id: string;

  @Prop({ required: true, trim: true })
  field_key: string;

  @Prop({ trim: true })
  name?: string;

  @Prop()
  order?: string;

  @Prop({ default: true })
  visible?: boolean;

  @Prop({ default: false })
  required?: boolean;

  @Prop({ default: false })
  readonly?: boolean;

  @Prop({ type: MongooseSchema.Types.Mixed })
  defaultValue?: any;

  @Prop({ default: false })
  indexed?: boolean;

  @Prop({ default: false })
  unique_per_project?: boolean;
}

export type FieldDocument = FieldSchemaClass & Document;
export const FieldSchema = SchemaFactory.createForClass(FieldSchemaClass);
