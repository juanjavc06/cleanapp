import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, isValidObjectId, SchemaTypes, Types } from 'mongoose';

@Schema({ timestamps: true })
export class UserSchemaClass {

    @Prop({ required: true })
    name: string;

    @Prop()
    lastName: string;

    @Prop({ required: true })
    email: string;

    @Prop()
    password: string;

    @Prop({ type: String })
    avatar?: string;

    @Prop({ type: String })
    color?: string;

    @Prop({ type: Types.ObjectId, ref: 'Rol' })
    rolId: Types.ObjectId;
}

export type UserDocument = UserSchemaClass & Document;
export const UserSchema = SchemaFactory.createForClass(UserSchemaClass);
