import mongoose, { model, Schema } from 'mongoose';



const PasswordForgot = new Schema({

    usuario_id: {
        type: Schema.Types.ObjectId,
        ref: 'usuarios'
    },

    //Almacena el token encriptado por el JWT
    hash: {
        type: String,
        required: true,
    },

    //Almacena la contraseña de validacion aleatoria. Esta aun no ha sido encriptada por JWT
    chain: {
        type: String,
        required: true,
    },

    //Maximo fecha invalido
    invalid: {
        type: Date,
        required: true,
        //El maximo de vida del token es de 15 minutos
        default: () => new Date(new Date().getTime() + 900000)
    },

    
    status: {
        type: Boolean,
        default: true
    }
},
    { timestamps: true });

export default model('password_forgot', PasswordForgot);