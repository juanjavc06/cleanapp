import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class SessionSchemaClass {
    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    userId: Types.ObjectId;

    @Prop({ type: Date, required: true })
    expiresAt: Date;

    @Prop({ type: Boolean, default: false })
    keepSession: boolean;

    @Prop({ type: Boolean, default: true })
    status: boolean;

    @Prop({ type: String })
    ip: string;
}

export type SessionDocument = SessionSchemaClass & Document;
export const SessionSchema = SchemaFactory.createForClass(SessionSchemaClass);
