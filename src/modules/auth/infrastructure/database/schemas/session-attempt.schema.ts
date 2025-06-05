import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class SessionAttemptSchemaClass {
    @Prop({ type: Types.ObjectId, ref: 'User' })
    userId?: Types.ObjectId;

    @Prop({ required: true })
    email: string;

    @Prop()
    ip: string;

    @Prop({ type: Boolean, default: false })
    success: boolean;

    @Prop({ type: Types.ObjectId, ref: 'Session' })
    sessionId?: Types.ObjectId;
}

export type SessionAttemptDocument = SessionAttemptSchemaClass & Document;
export const SessionAttemptSchema = SchemaFactory.createForClass(SessionAttemptSchemaClass);
