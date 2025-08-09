import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class ProjectSchemaClass {
    @Prop({ required: true }) name: string;
    @Prop() description?: string;
    @Prop({ default: true }) active?: boolean;
}

export type ProjectDocument = ProjectSchemaClass & Document;
export const ProjectSchema = SchemaFactory.createForClass(ProjectSchemaClass);