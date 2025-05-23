const crypto = require('crypto');
const dayjs = require('dayjs')
const utc = require('dayjs/plugin/utc')
const timezone = require('dayjs/plugin/timezone')
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const base64url = require('base64url');
const mongoosePaginate = require('mongoose-paginate-v2');

const SesionesIntentos = require('./sesiones_intentos.model');

const MongooseAggregatePaginateV2 = require('mongoose-aggregate-paginate-v2');

const PasswordForgot = require('./password_forgot.model')
const { FileSchemaType } = require('../config/file')

const Schema = mongoose.Schema;
const { ObjectId } = mongoose.Types;

// Config dayjs
dayjs.extend(utc)
dayjs.extend(timezone)


const Usuarios = new Schema({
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
		// required: true,
	},
    telefono: {
		type: String,
	},
    activo: {
		type: Boolean,
		required: true,
		default: true
	},
	avatar: FileSchemaType,
    departamento: {
		type: String,
	},
    rol_id: {
		type: ObjectId,
		ref: "roles"
	},

}, {
	timestamps: true
})


	/**
	 * @callback pre "SAVE"
	 * @description Se ejecuta antes de guardar en la base de datos.
	 * Se asegura de:
	 *   1) Encripta la password del usuario
	 *
	 * */
	.pre('save', async function () {

		if (this.password !== undefined && this.password !== "") {
			const salt = await bcrypt.genSalt(8); //Semilla para el hashing
			const hashPassword = await bcrypt.hash(this.password, salt);
			this.password = hashPassword;
		}
	})

	/**
	 * @callback pre "find"
	 * @description Se ejecuta antes de traer multiples elementos de la base de datos. Elimina la contraseña al traer la informacion.
	 * */
	.pre('find', async function () {
		this.select("-password")
	})

	/**
	 * @callback pre "delete"
	 * @description Se ejecuta antes de traer multiples elementos de la base de datos. Elimina la contraseña al traer la informacion.
	 * */
	.pre('deleteOne', async function () {
		try {
			this.avatar?.delete()
		} catch (error) {
			console.log("e", error)			
		}
	})



/**
* @static
* @methods
* @function login
*
* @description Verifica si el usuario esta registrado y la contraseña sea corercta.
* Retorna el token de acceso en caso correcto. Si no, arroja una excepecion,
* El usuario con rol Encuestador no puede inicar sesion
*
* @param email
* Correo del usuario
*
* @param password
* Contraseña
*
* @param passwordless Bool
* Indica si se puede hacer login sin la necesidad de password ya que inicio sesion con Google o Facebook
* */
Usuarios.statics.login = async function ({ email, password = "", ip, keep_session, passwordless }) {
    // Registrar el intento de inicio de sesión desde la IP y, si existe, asociarlo al usuario
    let intentoSesion = await this.model('sesiones_intentos').create({ ip, email });

    const user = await this.model('usuarios')
        .findOne({ email }, null, { includePassword: true })
        .populate("rol_id");

    if (user?._id) {
        await this.model('sesiones_intentos').updateOne({ _id: intentoSesion._id }, { $set: { usuario_id: user._id } });
    }

    if (user && !user.activo) {
        throw await intentoSesion.setError("La cuenta ha sido desactivada.");
    }

    if (!ip) {
        throw await intentoSesion.setError("Debes proporcionar una IP pública por razones de seguridad.");
    }

    // Obtener los intentos de sesión recientes tanto de la IP como del usuario en cuestión
    const intentosSesion = await this.model('sesiones_intentos').obtenerIntentosSesion(user?._id, ip);
    const ultimoIntento = await this.model('sesiones_intentos')
        .findOne({ $or: [{ usuario_id: user?._id }, { ip }] })
        .sort({ createdAt: -1 });

    // Verificar si las contraseñas coinciden
    let contrasenasCoinciden = passwordless || await bcrypt.compare(password, user?.password || "");

    // Validar si hay intentos fallidos y aplicar bloqueos según las reglas definidas
    if (!!ultimoIntento && !contrasenasCoinciden) {
        let ahora = dayjs.tz(Date.now(), "GMT");
        let momentoUltimoIntento = dayjs.tz(ultimoIntento.createdAt, "GMT");

        if (intentosSesion.length >= 5 && intentosSesion.length < 10 && momentoUltimoIntento.isAfter(ahora.subtract(1, 'minute'))) {
            throw await intentoSesion.setError("Inicio de sesión bloqueado durante 1 minuto debido a múltiples intentos fallidos.");
        }

        if (intentosSesion.length >= 10 && intentosSesion.length < 15 && momentoUltimoIntento.isAfter(ahora.subtract(5, 'minutes'))) {
            throw await intentoSesion.setError("Inicio de sesión bloqueado durante 5 minutos debido a múltiples intentos fallidos.");
        }

        if (intentosSesion.length >= 15 && intentosSesion.length < 20 && momentoUltimoIntento.isAfter(ahora.subtract(15, 'minutes'))) {
            throw await intentoSesion.setError("Inicio de sesión bloqueado durante 15 minutos debido a múltiples intentos fallidos.");
        }

        if (intentosSesion.length >= 20 && momentoUltimoIntento.isAfter(ahora.subtract(1, 'hour'))) {
            if (user != null) await user.setActive(false);
            throw await intentoSesion.setError("La cuenta ha sido desactivada por múltiples intentos fallidos. Solicite la recuperación de la cuenta.");
        }
    }

    // Si las contraseñas coinciden, crear la sesión y generar el token
    if (contrasenasCoinciden) {
        let vencimiento = dayjs.tz(Date.now(), "GMT").add(process.env.SECRET_TIME_VALID.slice(0, -1), process.env.SECRET_TIME_VALID.slice(-1)).toDate();

        if (keep_session) {
            vencimiento = dayjs.tz(Date.now(), "GMT").add(process.env.SECRET_REFRESH_TIME_VALID.slice(0, -1), process.env.SECRET_REFRESH_TIME_VALID.slice(-1)).toDate();
        }

        let session = await this.model("sesiones").create({
            usuario_id: user._id,
            vencimiento,
            keep_session
        });

        let token = 'Bearer ' + jwt.sign({ _id: user._id, sesion_id: session._id }, process.env.SECRET, { expiresIn: process.env.SECRET_TIME_VALID });
        let token_refresh;

        if (keep_session) {
            token_refresh = 'Bearer ' + jwt.sign({ _id: user._id, sesion_id: session._id }, process.env.SECRET_REFRESH, { expiresIn: process.env.SECRET_REFRESH_TIME_VALID });
        }

        // Asignar la sesión exitosa al intento de sesión
        await intentoSesion.setSession(session);

        return {
            token: token,
            token_refresh,
            user: {
                _id: user._id,
                nombre: user.nombre,
                apellidos: user.apellidos,
                email: user.email,
                avatar: user.avatar,
                rol_id: user.rol_id,
            }
        };
    } else {
        intentoSesion.estatus = false;
        await intentoSesion.save();
        throw await intentoSesion.setError("Credenciales incorrectas o usuario no registrado.");
    }
};

// Usuarios.statics.login = async function ({email, password = "", ip, keep_session, passwordless }) {

// 	//Se marca un intento de sesion desde la IP y si del usuario existe, del usuario
// 	let intentoSesion = await this.model('sesiones_intentos').create({ ip, email })

// 	const user = await this.model('usuarios').findOne({ email }, null, { includePassword: true }).populate("rol_id")

// 	if (user?._id)
// 		await this.model('sesiones_intentos').updateOne({ _id: intentoSesion._id }, { $set: { usuario_id: user?._id } })

// 	if (user && !user.activo) throw await intentoSesion.setError("The account has been deactivated")
// 	if (!ip) throw await intentoSesion.setError("You must have a Public IP for security")


// 	//Obtenemos los ultimos intentos de sesión tanto de la IP como del usuario en cuestión
// 	const intentosSesion = await this.model('sesiones_intentos').obtenerIntentosSesion(user?._id, ip)


// 	let ultimoIntento = await this.model('sesiones_intentos').findOne({ $or: [{ usuario_id: user?._id }, { ip }] }).sort({ createdAt: -1 })
// 	//Comparamos las contraseñas
// 	let contrasenasCoinciden = await bcrypt.compare(password, user?.password || "")

// 	if(passwordless) contrasenasCoinciden = true;
// 	console.log("intentosSesion", intentosSesion.length)
// 	console.log("intentosSesion", !contrasenasCoinciden)
// 	console.log("intentosSesion", !!ultimoIntento)

// 	//Si hay un ultimo intento y las contraseñas no coinciden
// 	if (!!ultimoIntento && !contrasenasCoinciden) {
// 		/*
// 		5 intentos fallidos de inicio de sesión, bloqueo de la cuenta durante 1 minuto
// 		10 intentos fallidos de inicio de sesión, bloqueo de la cuenta durante 5 minutos
// 		15 intentos fallidos de inicio de sesión, bloqueo de la cuenta durante 15 minutos
// 		20 intentos fallidos de inicio de sesión, bloqueo de la cuenta durante 1 hora
// 		+20 en menos de una hora, muerto
// 		*/

		
// 		let momentoUltimoIntento = dayjs.tz(ultimoIntento.createdAt, "GMT")
// 		let justoAhora = dayjs.tz(Date.now(), "GMT") //.add(21, "minute")

// 		// console.log("intentosSesion", momentoUltimoIntento.isAfter(justoAhora.subtract(1, 'minute')))
// 		// console.log("momentoUltimoIntento.isAfter(justoAhora.subtract(1, 'minute'))", momentoUltimoIntento.isAfter(justoAhora.subtract(1, 'minute')))


// 		console.log("intentosSesion.length == 5", intentosSesion.length == 5)
// 		console.log("momentoUltimoIntento.isAfter(justoAhora.subtract(1, 'minute'))", momentoUltimoIntento.isAfter(justoAhora.subtract(1, 'minute')))
// 		//Si son mas de 5 intentos, menos de 10, se bloquea un minuto
// 		if (intentosSesion.length == 5 && momentoUltimoIntento.isAfter(justoAhora.subtract(1, 'minute')))
// 			throw await intentoSesion.setError("Inicio de sesión bloqueado durante 1 minuto debido a múltiples intentos fallidos de inicio de sesión")

// 		//Si son mas de 5 intentos, menos de 10, se bloquea un minuto
// 		if (intentosSesion.length == 10 && momentoUltimoIntento.isAfter(justoAhora.subtract(5, 'minute')))
// 			throw await intentoSesion.setError("Inicio de sesión bloqueado durante 5 minutos debido a múltiples intentos fallidos de inicio de sesión")

// 		//Si son mas de 5 intentos, menos de 10, se bloquea un minuto
// 		if (intentosSesion.length == 15 && momentoUltimoIntento.isAfter(justoAhora.subtract(20, 'minute')))
// 			throw await intentoSesion.setError("Inicio de sesión bloqueado durante 15 minutos debido a múltiples intentos fallidos de inicio de sesión")

// 		//Se van a admitir 5 intentos más despeus de 20.
// 		if (intentosSesion.length > 20) {
// 			//El usuario se desactiva por seguridad, es necesario verificar por correo electronico. 
			
// 			if (user != null)
// 				await user.setActive(false)

// 			// console.log("intentosSesion[19]", intentosSesion[19])
// 			// if (.)

// 			throw await intentoSesion.setError("El inicio de sesión ha sido bloqueado debido a múltiples intentos fallidos, solicito la recuperación de la cuenta.")
// 		}
// 	}

// 	//Si las contraseñas son correctas
// 	if (contrasenasCoinciden) {
// 		let vencimiento = dayjs.tz(Date.now(), "GMT").add(process.env.SECRET_TIME_VALID.slice(0, -1), process.env.SECRET_TIME_VALID.slice(-1)).toDate()

// 		if (keep_session)
// 			vencimiento = dayjs.tz(Date.now(), "GMT").add(process.env.SECRET_REFRESH_TIME_VALID.slice(0, -1), process.env.SECRET_REFRESH_TIME_VALID.slice(-1)).toDate()

// 		//Creamos la sesión en el service
// 		let session = await this.model("sesiones").create({
// 			usuario_id: user._id,
// 			vencimiento,
// 			keep_session
// 		})

// 		let token = 'Bearer ' + jwt.sign({ _id: user._id, sesion_id: session._id }, process.env.SECRET, { expiresIn: process.env.SECRET_TIME_VALID })
// 		let token_refresh
// 		if (keep_session) {
// 			token_refresh = 'Bearer ' + jwt.sign({ _id: user._id, sesion_id: session._id }, process.env.SECRET_REFRESH, { expiresIn: process.env.SECRET_REFRESH_TIME_VALID })
// 		}

// 		delete user.posicion;
// 		delete user.email;

// 		//Al intento de sesion, le asignamos la sesión exitosa y decimos que fue exitoso
// 		await intentoSesion.setSession(session)

// 		// let cliente = await this.model('clientes').findOne({ _id: user.cliente_id })

// 		return {
// 			token: token,
// 			token_refresh,
// 			user: {
// 				_id: user._id,
// 				nombre: user.nombre,
// 				apellidos: user.apellidos,
// 				email: user.email,
// 				avatar: user.avatar,
// 				rol_id: user.rol_id,
// 			}
// 		}
// 	} else {
// 		intentoSesion.estatus = false
// 		await intentoSesion.save()
// 		throw await intentoSesion.setError("Incorrect credentials or unregistered user.")
// 	}
	
// };

/**
 * @static
 * @methods
 * @function recoveryToken
 *
 * @description Genera un token de validacion de contraseña
 *
 * @param email
 * Correo del usuario
 *
 * */

Usuarios.statics.recoveryToken = async function (email) {
	/* El token  que se genera */
	let user = await this.model('usuarios').findOne({ email: email }).select('-password');
	//Usuario no existe
	if (user == null) throw 'Usuario no existe';

	const chain = base64url(crypto.randomBytes(32));
	const salt = await bcrypt.genSalt(8); //Semilla para el hashing
	//Token encriptado por bcrypt
	//Contraseña aletoria para realizar la validacion
	const hash = await bcrypt.hash(chain, salt);
	//Se debe retornar el token ENCRIPTADO, no se retorna la contraseña real.
	let password = await PasswordForgot.create({
		usuarios_id: user._id,
		chain: chain,
		hash: hash
	});
	return {
		user,
		password
	};

};

/**
 * @static
 * @methods
 * @function updatePasswordTokenizer
 *
 * @description Verifica el codigo de validacion de contraseña
 *
 * @param email
 * Correo del usuario
 *
 * */
Usuarios.statics.updatePasswordTokenizer = async function (email, password, token) {


	let user = await this.model('usuarios').findOne({ email: email });

	if (user == null)
		throw {
			success: false,
			message: "It is not possible to recover the password (The user does not exist)"
		};

	let forgotPassword = await PasswordForgot.findOne({
		usuarios_id: user._id,
		hash: token,
		status: true
	}).sort({ createdAt: -1 })

	if (forgotPassword == null)
		throw {
			success: false,
			message: "Unable to recover password (Request not found.)"
		};

	if (await bcrypt.compare(forgotPassword.chain, token)) {
		user.password = password;
		forgotPassword.status = false;
		await user.save();
		await forgotPassword.save();
		return {
			success: true,
			message: "Correctly Updated",
		}
	}

	throw {
		success: false,
		message: "Can't update",
	}
};

/**
 * @static
 * @methods
 * @function token
 *
 * @description Crea un nuevo token de acceso para el usuario que inicia sesion con Facebook
 * */
Usuarios.methods.token = function () {
    return 'Bearer ' + jwt.sign({ _id: this._id }, process.env.SECRET, { expiresIn: '24h' });
};


Usuarios.methods.hasPermission = function checkIfhasPermission (...permissionsArray){
    for (const permissionArray in permissionsArray) {
        try {
            let tempPermission = this.rol_id.permisos
            if (Array.isArray(permissionsArray[permissionArray]))
                for (const iterator of permissionsArray[permissionArray]) {
                    tempPermission = tempPermission[iterator]
                }
            else 
                tempPermission = Boolean(permissionsArray[permissionArray])
             
			console.log("this.rol_id.permisos", tempPermission)
            if (tempPermission == true) return true
        } catch (error) {
            return false
        }
        return false
    }
}

Usuarios.methods.setActive = function (activo = false) {
	this.activo = activo
	return this.save()
}

Usuarios.plugin(mongoosePaginate);
Usuarios.plugin(MongooseAggregatePaginateV2)


let UsuariosModel = mongoose.model('usuarios', Usuarios)
UsuariosModel.aggregatePaginate.options = {
    customLabels: {
        totalDocs: 'total',
        docs: 'data',
        limit: 'limit',
        page: 'page',
        nextPage: 'next',
        prevPage: 'prev',
        totalPages: 'pages',
    },
    collation: { locale: 'es' }
};
module.exports = UsuariosModel

