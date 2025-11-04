import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ _id: false })
class AccountSnapshotItemSchemaClass {
  @Prop({ required: true, trim: true })
  field_key: string;

  @Prop({ type: MongooseSchema.Types.Mixed })
  value?: any;
}

@Schema({ timestamps: true, collection: 'accounts' })
export class AccountSchemaClass {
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

  @Prop({ type: [AccountSnapshotItemSchemaClass], default: [] })
  snapshot?: AccountSnapshotItemSchemaClass[];
}

export type AccountDocument = AccountSchemaClass & Document;
export const AccountSchema = SchemaFactory.createForClass(AccountSchemaClass);
