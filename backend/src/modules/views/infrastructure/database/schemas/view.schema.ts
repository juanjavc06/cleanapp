import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class ViewSchemaClass {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Project', required: true })
  project_id: string;

  @Prop({ type: String })
  filters?: string;

  @Prop({ type: MongooseSchema.Types.Mixed })
  sorts?: any;

  @Prop({ type: MongooseSchema.Types.Mixed })
  columns?: any;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'ViewTemplate' })
  view_template_id?: string;

  @Prop({ type: Boolean, default: false })
  is_default?: boolean;
}

export type ViewDocument = ViewSchemaClass & Document;
export const ViewSchema = SchemaFactory.createForClass(ViewSchemaClass);
// Ensure only one default view per project
ViewSchema.index(
  { project_id: 1 },
  { unique: true, partialFilterExpression: { is_default: true } },
);
