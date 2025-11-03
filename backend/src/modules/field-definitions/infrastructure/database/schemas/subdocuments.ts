import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema } from 'mongoose';

@Schema({ _id: false })
export class ValidatorSubdoc {
  @Prop({ type: MongooseSchema.Types.Mixed })
  params?: any;

  @Prop({ default: false })
  enabled?: boolean;
}

export const ValidatorSubdocSchema = SchemaFactory.createForClass(ValidatorSubdoc);

@Schema({ _id: false })
export class OptionSubdoc {
  @Prop({ required: true })
  value: string;

  @Prop({ required: true })
  label: string;
}

export const OptionSubdocSchema = SchemaFactory.createForClass(OptionSubdoc);
