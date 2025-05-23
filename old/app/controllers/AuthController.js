const UsuariosController = require('./UsuariosController')
const base32 = require('base32')
const jwt = require('jsonwebtoken')
const Bitacora = require('../../models/bitacora');

const Mail = require('../Mail');
const Usuarios = require('../../models/usuarios');
const sesiones = require('../../models/sesiones');


/**
 * @class AuthController.js
 * @description Clase que contiene los metodos de logeado del sistema
 */
class AuthController {

    /**
     * @static
     * @memberof AuthController
     * @param {string} email Correo de la cuenta
     * @param {string} password Clave de la cuenta
     * @param {string} device_id Identificador del dispositivo
     * @method login
     * @description Metodo que valida las claves para el acceso al sistema
     * */
    static login = async ({ body, ip }, response) => {

        body.email =  body.email?.trim()
        body.ip = ip

        Usuarios.login(body)
            .then(async success => {
                if (body.keep_session)
                    response.cookie('refresh', success.token_refresh, {
                        httpOnly: true,
                        secure: true,
                        sameSite: 'None',
                        maxAge: 24 * 60 * 60 * 90
                    })
                   
                return response.header('Authorization', success.token).status(200).json(success)
            })
            .catch(async error => {
                console.log(error)
                return response.status(400).json(error)
            })

    };


    /**
     * @static
     * @memberof AuthController
     * @param {string} email Correo de la cuenta
     * @param {string} password Clave de la cuenta
     * @param {string} device_id Identificador del dispositivo
     * @method login
     * @description Metodo que valida las claves para el acceso al sistema
     * */
    static logout = async (request, response) => {

        console.log(request.cookies['refresh'])
        if (request.cookies['refresh']) {
            try {
                let { sesion_id } = jwt.verify(request.cookies['refresh'].split(' ')[1], process.env.SECRET_REFRESH)
                await sesiones.updateOne({ _id: sesion_id }, { status: false })
            } catch (error) {
                console.log("ERROR", error)
            }
        }
        response.clearCookie("refresh").status(200).send()

    };


    /**
     * @static
     * @memberof AuthController
     *
     * @function userLogged
     * @description para obtener el objeto del usuario loggeado
     * */
    static userLogged = async (request, response) => {
        let user = await Usuarios.findOne({
            _id: request.user._id
        })
            .select('-password')
            .populate("rol_id")
            .lean()


        response.status(200).json({
            success: true,
            message: "Usuario Loggeado",
            data: user
        });
    };



    /**
     * @static
     * @memberof AuthController
     *
     * @function updatePassword
     * @description Actualiza la contraseña con base a los parametros del body.
     *
     * @params
     * request.body.{}
     * * id : El ID del usuario a cambiar. Si esta definido, entonces debe tener rol de administrador. EN caso contrario se actualiza la contrasena del usuario loggeado.
     * * old_password : Contraseña vieja
     * * password : Contrasena nueva
     * * password_confirm : Para confirmar la contrasena nueva
     *
     * */
    static updatePassword = async (request, response) => {
        return UsuariosController.updatePassword(request, response);
    };


    /**
     * @static
     * @memberof AuthController
     * @param {string} email Correo de la cuenta
     * @function recovery
     * @description Controlador que llama a la generacion de un nuevo token.
     * */
    static recovery = async (request, response) => {
        
        console.log('request', request.body);
        let usr = request.user
        
        Usuarios.recoveryToken(request.body.email.trim()).
            then(async ({
                user,
                password
            }) => {
                await Bitacora.create({
                    accion: 'Password Recovery',
                    usuario: usr?._id,
                    objecto: user?._id,
                    coleccion: 'password_forgot',
                    descripcion: `Se solicitó recuperar la contraseña para ${user?.nombre}`
                }) 
                const mail = new Mail({
                    subject: 'Recuperación de Contraseña - HM',
                    template: 'recovery',
                    values: password.toObject(),
                    user: user,
                    attachments: [],
                    from_email: 'testing@bigcodders.com'
                })
                mail.send()
                    .then((message) => {
                        response.status(200).json({
                            success: true,
                            message: "Revise su correo electrónico para proceder con la recuperación.",
                        })

                    })
                    .catch((error) => {
                        console.log('error', error);
                        response.status(400).json({
                            success: false,
                            message: "Recuperar contraseña.",
                        })
                    })
            })
            .catch(error => {
                console.log('e', error);
                return response.status(400).json(error)
            })
    };


    /**
     * @static
     * @memberof AuthController
     * @param {string} email Correo de la cuenta
     * @param {string} password Clave de la cuenta
     * @param {base32} token Token codificado en base32
     * @function update
     * @description Actualiza el token del password
     * */
    static updatePasswordTokenizer = async (request, response) => {
        let body = request.body

        console.log('body', body);
        console.log('body', base32.decode(body.token));
        Usuarios.updatePasswordTokenizer(body.email, body.password, (base32.decode(body.token)))
            .then(async success => {
                //una ve actualizada la contraseña, iniciamos sesion
                return response.status(200).json(success)
                    
                })
            .catch(error => {
                console.log("error", error)
                return response.status(400).json(error)
            })
    };

}
module.exports = AuthController;