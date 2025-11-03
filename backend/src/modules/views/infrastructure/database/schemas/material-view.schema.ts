import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class MaterialViewSchemaClass {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'View', required: true })
  view_id: string;

  @Prop({ type: MongooseSchema.Types.Mixed })
  snapshot: any;
}

export type MaterialViewDocument = MaterialViewSchemaClass & Document;
export const MaterialViewSchema = SchemaFactory.createForClass(MaterialViewSchemaClass);
