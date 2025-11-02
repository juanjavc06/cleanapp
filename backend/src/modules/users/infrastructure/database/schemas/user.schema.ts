import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { Document, SchemaTypes, Types } from 'mongoose';
import { SharedFileSchema, SharedFileSchemaClass } from 'src/shared/schemas/file-meta.schema';


// public name: string,
// public familyName: string,

// public email: string,
// public password: string,

// public avatar: string,
// public color: string,

@Schema({ timestamps: true })
export class UserSchemaClass {

    @Prop({ required: true })
    name: string;

    @Prop()
    familyName: string;


    @Prop({ required: true })
    email: string;

    @Prop()
    password: string;
    

    @Prop({ type: SharedFileSchema })
    avatar?: SharedFileSchemaClass;

    @Prop({ type: String })
    color?: string;

    @Prop({ type: Boolean, default: true })
    active: boolean;

    @Prop({ type: Types.ObjectId, ref: 'Role' })
    rol_id: Types.ObjectId;
}

export type UserDocument = UserSchemaClass & Document;
export const UserSchema = SchemaFactory.createForClass(UserSchemaClass);
