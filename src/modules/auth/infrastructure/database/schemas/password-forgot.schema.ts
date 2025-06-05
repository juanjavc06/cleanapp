import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class PasswordForgotSchemaClass {
    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    userId: Types.ObjectId;

    @Prop({ required: true })
    hash: string;

    @Prop({ required: true })
    chain: string;

    @Prop({ type: Date, default: () => new Date(Date.now() + 86400000) })
    invalid: Date;

    @Prop({ type: Boolean, default: true })
    status: boolean;
}

export type PasswordForgotDocument = PasswordForgotSchemaClass & Document;
export const PasswordForgotSchema = SchemaFactory.createForClass(PasswordForgotSchemaClass);
