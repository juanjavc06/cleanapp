import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Model, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class FileSchema {
  @Prop({ required: true }) bucket: string;
  @Prop({ required: true }) key: string;
  @Prop({ required: true }) originalName: string;
  @Prop({ required: true }) extension: string;
  @Prop({ required: true }) size: number;
  @Prop({ required: true }) url: string;

  @Prop({
    type: [
      {
        action: { type: String },
        timestamp: { type: Date },
      },
    ],
    default: [],
  })
  history: { action: string; timestamp: Date }[];

  addHistory(action: string): void {
    this.history.push({ action, timestamp: new Date() });
  }
}

// Documento
export type FileDocument = FileSchema & Document;

// Modelo extendido
export interface FileModel extends Model<FileDocument> {
  addHistoryPush(fileId: string, action: string): Promise<FileDocument | null>;
}

export const FileSchemaDef = SchemaFactory.createForClass(FileSchema);

