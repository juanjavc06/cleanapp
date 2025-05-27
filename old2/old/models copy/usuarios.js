
const crypto = require('crypto')
const moment = require('moment-timezone')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')
const base64url = require('base64url')
const mongoosePaginate = require('mongoose-paginate-v2')
const mongooseAggregatePaginateV2 = require('mongoose-aggregate-paginate-v2')

const SesionesIntentos = require('./sesiones_intentos');
const PasswordForgot = require('./password_forgot');


const FB = require('fb').default;

const { FileSchemaType } = require('../app/File')

const { Types, Schema } = mongoose
const { ObjectId } = Types

const Usuarios = new Schema({

	/**
	 * Primer registro
	 * */
	nombre: {
		type: String,
		required: true,
	},
	telefono: {
		type: String,
	},
	password: {
		type: String,
	},
	email: {
		type: String,
		required: true,
		unique: true,
		index: true,
	},
	avatar: {
		type: FileSchemaType
	},
	color: {
		type: String,
		default: '#cccccc'
	},

	facebook: {
		type: Object,

		default: {
			accessToken: String,
			data_access_expiration_time: String,
			grantedScopes: String,
			graphDomain: String,
			signedRequest: String,
			userID: String,
			updateOn: Date,

		},
	},
	// Es la cuenta de empresa que creo esta cuenta. Si esta vacia, es que es una cuenta de empresa.-
	parent_user: {
		type: ObjectId,
		ref: 'usuarios',
		default: null,
		required: false
	},

	//new
	proyectos_permisos: [
		{
			type: ObjectId,
			ref: 'proyectos',
		},
	],

	proyectos_all: {
		type: Boolean,
		default: false
	},

	rol_id: {
		type: ObjectId,
		ref: 'roles'
	},

	activo: {
		type: Boolean,
		default: true
	}
}, {
	timestamps: true,
	emitIndexErrors: true,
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
		const { includePassword = false } = this.options
		if (includePassword !== true)
			this.select("-password")

	})
	.pre('findOne', async function () {
		const { includePassword = false } = this.options
		if (includePassword !== true)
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
* */
Usuarios.statics.login = async function ({
	email,
	password,
	keep_session,
	ip,
}) {

	//Se marca un intento de sesion desde la IP y si del usuario existe, del usuario
	let intentoSesion = await this.model('sesiones_intentos').create({ ip, email })

	const user = await this.model('usuarios').findOne({ email }, null, { includePassword: true }).populate("rol_id")

	if (user?._id)
		await this.model('sesiones_intentos').updateOne({ _id: intentoSesion._id }, { $set: { usuario_id: user?._id } })

	if (user && !user.activo) throw await intentoSesion.setError("La cuenta ha sido desactivada")
	if (!ip) throw await intentoSesion.setError("Debe de tener una IP Publica por seguridad")


	//Obtenemos los ultimos intentos de sesión tanto de la IP como del usuario en cuestión
	const intentosSesion = await this.model('sesiones_intentos').obtenerIntentosSesion(user?._id, ip)
	let ultimoIntento = await this.model('sesiones_intentos').findOne({ $or: [{ usuario_id: user?._id }, { ip }] }).sort({ createdAt: -1 })
	//Comparamos las contraseñas
	let contrasenasCoinciden = await bcrypt.compare(password, user?.password || "")


	//Si hay un ultimo intento y las contraseñas no coinciden
	if (!!ultimoIntento && !contrasenasCoinciden) {
		/*
		5 intentos fallidos de inicio de sesión, bloqueo de la cuenta durante 1 minuto
		10 intentos fallidos de inicio de sesión, bloqueo de la cuenta durante 5 minutos
		15 intentos fallidos de inicio de sesión, bloqueo de la cuenta durante 15 minutos
		20 intentos fallidos de inicio de sesión, bloqueo de la cuenta durante 1 hora
		+20 en menos de una hora, muerto
		*/
		let momentoUltimoIntento = moment.tz(ultimoIntento.createdAt, "GMT")
		let justoAhora = moment.tz(Date.now(), "GMT") //.add(21, "minute")

		//Si son mas de 5 intentos, menos de 10, se bloquea un minuto
		if (intentosSesion.length == 5 && momentoUltimoIntento.isAfter(justoAhora.subtract(1, 'minute')))
			throw await intentoSesion.setError("El inicio de sesión se ha bloqueado durante 1 minuto por multiples intentos de sesión fallidos")

		//Si son mas de 5 intentos, menos de 10, se bloquea un minuto
		if (intentosSesion.length == 10 && momentoUltimoIntento.isAfter(justoAhora.subtract(5, 'minute')))
			throw await intentoSesion.setError("El inicio de sesión se ha bloqueado durante 5 minutos por multiples intentos de sesión fallidos")

		//Si son mas de 5 intentos, menos de 10, se bloquea un minuto
		if (intentosSesion.length == 15 && momentoUltimoIntento.isAfter(justoAhora.subtract(20, 'minute')))
			throw await intentoSesion.setError("El inicio de sesión se ha bloqueado durante 15 minutos por multiples intentos de sesión fallidos")

		//Se van a admitir 5 intentos más despeus de 20.
		if (intentosSesion.length > 20) {
			//El usuario se desactiva por seguridad, es necesario verificar por correo electronico. 
			await user.deactivate()
			throw await intentoSesion.setError("El inicio de sesión se ha bloqueado por multiples intentos fallidos, solicite la recuperación del la cuenta")
		}
	}

	//Si las contraseñas son correctas
	if (contrasenasCoinciden) {
		let vencimiento = moment.tz(Date.now(), "GMT").add(process.env.SECRET_TIME_VALID.slice(0, -1), process.env.SECRET_TIME_VALID.slice(-1)).toDate()

		if (keep_session)
			vencimiento = moment.tz(Date.now(), "GMT").add(process.env.SECRET_REFRESH_TIME_VALID.slice(0, -1), process.env.SECRET_REFRESH_TIME_VALID.slice(-1)).toDate()

		//Creamos la sesión en el service
		let session = await this.model("sesiones").create({
			usuario_id: user._id,
			vencimiento,
			keep_session
		})

		let token = 'Bearer ' + jwt.sign({ _id: user._id, sesion_id: session._id }, process.env.SECRET, { expiresIn: process.env.SECRET_TIME_VALID })
		let token_refresh
		if (keep_session) {
			token_refresh = 'Bearer ' + jwt.sign({ _id: user._id, sesion_id: session._id }, process.env.SECRET_REFRESH, { expiresIn: process.env.SECRET_REFRESH_TIME_VALID })
		}

		delete user.posicion;
		delete user.email;

		//Al intento de sesion, le asignamos la sesión exitosa y decimos que fue exitoso
		await intentoSesion.setSession(session)

		return {
			token: token,
			token_refresh,
			user: {
				_id: user._id,
				nombre: user.nombre,
				apellidos: user.apellidos,
				email: user.email,
				avatar: user.avatar,
				rol_id: user.rol_id
			}
		}
	} else {
		intentoSesion.estatus = false
		await intentoSesion.save()
		throw await intentoSesion.setError("Credenciales incorrectas o usuario no registrado.")
	}

};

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
	console.log('user', user);
	console.log('1');

	if (user == null) throw {
		success: false,
		message: 'Error al procesar la transacción.'
	};

	console.log('2');

	const chain = base64url(crypto.randomBytes(32));
	console.log('3');

	const salt = await bcrypt.genSalt(8); //Semilla para el hashing
	//Token encriptado por bcrypt

	console.log('4');

	//Contraseña aletoria para realizar la validacion
	const hash = await bcrypt.hash(chain, salt);
	console.log('5');
	//Se debe retornar el token ENCRIPTADO, no se retorna la contraseña real.

	let password

	try {
		password = await PasswordForgot.create({
			usuarios_id: user._id,
			chain: chain,
			hash: hash
		});
	} catch (error) {
		console.log('error', error);
	}

	console.log('6');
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
			message: "No es posible recuperar la contraseña (El usuario no existe)"
		};

	let forgotPassword = await PasswordForgot.findOne({
		usuarios_id: user._id,
		hash: token,
		status: true
	}).sort({ createdAt: -1 })

	console.log('forgotPassword', forgotPassword);

	if (forgotPassword == null)
		throw {
			success: false,
			message: "No es posible recuperar la contraseña (No se encontro la solicitud.)"
		};

	if (await bcrypt.compare(forgotPassword.chain, token)) {
		user.password = password;
		forgotPassword.status = false;
		await user.save();
		await forgotPassword.save();
		return {
			success: true,
			message: "Actualizada Correctamente",
		}
	}

	throw {
		success: false,
		message: "No se puede actualizar..",
	}
};


Usuarios.methods.hasPermission = function checkIfhasPermission(...permissionsArray) {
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


Usuarios.methods.getLongToken = async function () {
	const options = {
		'fields': "email,first_name,middle_name,last_name",
		'grant_type': 'fb_exchange_token',
		'client_id': process.env.FB_APP_ID,
		'client_secret': process.env.FB_APP_ID_SECRET,
		'fb_exchange_token': this.facebook.accessToken
	}

	let thisUser = this;


	return new Promise((resolve, reject) => {

		FB.api('/oauth/access_token', 'GET', options,
			async res => {
				console.log(' - -  - -  - -  - -  - -  - -  - -  - -  - -  - -  - - ')
				console.log(' - -  - -  - -  - -  - -  - -  - -  - -  - -  - -  - - ')
				console.log(' - -  - -  - -  - -  - -  - -  - -  - -  - -  - -  - - ')
				console.log(' - -  - -  - -  - -  - -  - -  - -  - -  - -  - -  - - ')
				console.log(' - -  - -  - -  - -  - -  - -  - -  - -  - -  - -  - - ')
				console.log(' - -  - -  - -  - -  - -  - -  - -  - -  - -  - -  - - ')
				console.log(' - -  - -  - -  - -  - -  - -  - -  - -  - -  - -  - - ')
				console.log(' - -  - -  - -  - -  - -  - -  - -  - -  - -  - -  - - ')
				console.log('res', res)

				if (res) {
					let valoresToken = {
						'facebook.accessToken': res.access_token,
						mensaje_enviado: false
					}
					if (res.expires_in) {
						console.log('res.expires_in', res.expires_in)
						valoresToken['facebook.expiresIn'] = res.expires_in
						valoresToken['facebook.updateOn'] = new Date()
					}
					thisUser.model('usuarios').updateOne({ _id: thisUser._id }, valoresToken)
						.then(result => thisUser.model('usuarios').findOne({ _id: thisUser._id }).select('-password').populate('rol_id')
							.then(user => resolve(user))
							.catch(error => reject(error))
						)
						.catch(error => reject())
				} else {
					reject();
				}
			})
	});


}


Usuarios.methods.setActive = function (activo = false) {
	this.activo = activo
	return this.save()
}

Usuarios.plugin(mongoosePaginate);
Usuarios.plugin(mongooseAggregatePaginateV2)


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