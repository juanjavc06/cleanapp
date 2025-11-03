import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class ViewTemplateSchemaClass {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Project', required: true })
  project_id: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'ViewTemplate' })
  view_template_id?: string;

  @Prop({ type: MongooseSchema.Types.Mixed })
  columns?: any;

  @Prop({ type: MongooseSchema.Types.Mixed })
  sorts?: any;

  @Prop({ type: String })
  filters?: string;
}

export type ViewTemplateDocument = ViewTemplateSchemaClass & Document;
export const ViewTemplateSchema = SchemaFactory.createForClass(ViewTemplateSchemaClass);
