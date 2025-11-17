import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class ProjectSchemaClass {
    @Prop({ required: true }) name: string;
    @Prop() description?: string;
    @Prop({ default: true }) active?: boolean;
    @Prop() image?: string;
    @Prop() banner?: string;
    @Prop() content?: string;
    @Prop() categoryId?: string;
    @Prop({ default: false }) isTemplate?: boolean;
    @Prop({ default: false }) initialized?: boolean;
}

export type ProjectDocument = ProjectSchemaClass & Document;
export const ProjectSchema = SchemaFactory.createForClass(ProjectSchemaClass);