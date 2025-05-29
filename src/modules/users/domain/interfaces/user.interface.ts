// export interface Role  {
//     _id?: string;
//     name: string;
//     description?: string;
//     editable?: boolean;
//     type?: number;
//     permissions?: Permission[];
// }

export interface User {
    _id?: string;
    
    name: string;
    lastName: string;

    email: string;
    password?: string;
    phone?: string;

    active?: boolean;

    rol_id?: string;
}

// const Usuarios = new Schema({
// 	nombre: {
// 		type: String,
// 	},
// 	apellidos: {
// 		type: String,
// 	},
// 	email: {
// 		type: String,
// 		unique: true
// 	},
// 	password: {
// 		type: String,
// 		// required: true,
// 	},
//     telefono: {
// 		type: String,
// 	},
//     activo: {
// 		type: Boolean,
// 		required: true,
// 		default: true
// 	},
// 	avatar: FileSchemaType,
//     departamento: {
// 		type: String,
// 	},
//     rol_id: {
// 		type: ObjectId,
// 		ref: "roles"
// 	},

// }, {
// 	timestamps: true
// })
