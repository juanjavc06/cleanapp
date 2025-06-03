
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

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

    @Prop({ required: true })
    avatar: string;

    @Prop({ required: true })
    color: string;

    // @Prop({ required: true })
    // facebook: FacebookAuth;

    // @Prop({ required: true })
    // google: GoogleAuth;

    // @Prop({ required: true })
    // apple: AppleAuth;

    // @Prop({ required: true })
    // x: XAuth;

    // constructor(
    //     public _id: string,

    //     public name: string,
    //     public lastName: string,
        
    //     public email: string,
    //     public password: string,

    //     public avatar: string,
    //     public color: string,

    //     public facebook: FacebookAuth,
    //     public google: GoogleAuth,
    //     public apple: AppleAuth,
    //     public x: XAuth,
    // ) {}

//   @Prop({ required: true }) name: string;
//   @Prop() description?: string;
//   @Prop() editable?: boolean;
//   @Prop() type?: number;
//   @Prop({ type: [String] }) permissions?: string[];
}

export type UserDocument = UserSchemaClass & Document;
export const UserSchema = SchemaFactory.createForClass(UserSchemaClass);
