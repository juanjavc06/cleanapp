import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class SharedFileSchemaClass {
    @Prop({ required: true }) bucket: string;
    @Prop({ required: true }) key: string;
    @Prop({ required: true }) originalName: string;
    @Prop({ required: true }) extension: string;
    @Prop({ required: true }) size: number;
    @Prop({ required: true }) url: string;
    @Prop({ type: [Object], default: [] }) history?: { action: string; timestamp: Date }[];
}

export type SharedFileDocument = SharedFileSchemaClass & Document;
export const SharedFileSchema = SchemaFactory.createForClass(SharedFileSchemaClass);
