import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ _id: false })
class LeadSnapshotItemSchemaClass {
  @Prop({ required: true, trim: true })
  field_key: string;

  @Prop({ type: MongooseSchema.Types.Mixed })
  value?: any;
}

@Schema({ timestamps: true })
export class LeadSchemaClass {
  @Prop({ required: true, trim: true })
  uuid: string;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true })
  description?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Project', required: true })
  project_id: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  user_id: string;

  @Prop({ type: [LeadSnapshotItemSchemaClass], default: [] })
  snapshot?: LeadSnapshotItemSchemaClass[];
}

export type LeadDocument = LeadSchemaClass & Document;
export const LeadSchema = SchemaFactory.createForClass(LeadSchemaClass);
