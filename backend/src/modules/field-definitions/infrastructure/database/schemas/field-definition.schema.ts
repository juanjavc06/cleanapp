import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { FieldTypeEnum } from '../../../domain/enums/field-type.enum';
import { OptionSubdoc, ValidatorSubdoc } from './subdocuments';

@Schema({ timestamps: true })
export class FieldDefinitionSchemaClass {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Project', required: true })
  project_id: string;

  @Prop({ required: true, trim: true })
  key: string;

  @Prop({ trim: true })
  name?: string;

  @Prop({ enum: Object.values(FieldTypeEnum) })
  type?: FieldTypeEnum;

  @Prop({ type: [ValidatorSubdoc], default: [] })
  validator?: ValidatorSubdoc[];

  @Prop({ type: [OptionSubdoc], default: [] })
  options?: OptionSubdoc[];
}

export type FieldDefinitionDocument = FieldDefinitionSchemaClass & Document;
export const FieldDefinitionSchema = SchemaFactory.createForClass(FieldDefinitionSchemaClass);
