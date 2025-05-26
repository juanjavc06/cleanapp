import mongoose, { Schema, model, ObjectId, Model, Document, AggregatePaginateModel } from 'mongoose';
import mongooseAggregatePaginate from 'mongoose-aggregate-paginate-v2';
import mongoosePaginate from 'mongoose-paginate-v2';


const { ObjectId: ObjectIdType } = mongoose.Types;

export interface UserAttrs {
	nombre: string;
	apellidos: string;
	email: string;
	password: string;
	activo: boolean;
	rol_id: ObjectId;
}


export interface UserDoc extends Document {
	toObject(): UserAttrs;
}

const UserSchema = new Schema({
	nombre: {
		type: String,
	},
	apellidos: {
		type: String,
	},
	email: {
		type: String,
		unique: true
	},
	password: {
		type: String,
		required: true,
	},
	telefono: {
		type: String,
	},
	departamento: {
		type: String,
	},
	activo: {
		type: Boolean,
		required: true,
		default: true
	},
	// avatar: FileSchemaType,

	rol_id: {
		type: ObjectIdType,
		ref: "roles"
	},

}, {
	timestamps: true
})

UserSchema.plugin(mongooseAggregatePaginate)

const UserModel = model<UserDoc, AggregatePaginateModel<UserDoc>>('users', UserSchema);

export default UserModel