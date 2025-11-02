import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class SharedFileSchemaClass {
    @Prop() bucket: string;
    @Prop() key: string;
    @Prop() originalName: string;
    @Prop() extension: string;
    @Prop() size: number;
    @Prop() url: string;
    @Prop({ type: [Object], default: [] }) history?: { action: string; timestamp: Date }[];
}

export type SharedFileDocument = SharedFileSchemaClass & Document;
export const SharedFileSchema = SchemaFactory.createForClass(SharedFileSchemaClass);
