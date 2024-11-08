// const Mail = require('../Mail');
const base32 = require('base32');
const jwt = require('jsonwebtoken');
const Usuarios = require('../models/users.model');
const crypto = require("crypto");
const Mail = require("../config/mail");
const Sesiones = require('../models/sesiones.model');

// Función auxiliar para manejar errores
const handleError = (response, message, statusCode = 400) => {
    console.error(message);
    return response.status(statusCode).json({ message });
};

// Iniciar sesión
exports.login = async (req, res) => {
    const { body, ip } = req;

    if (!body || !body.email || !body.password) {
        return handleError(res, 'Invalid application format', 400);
    }
    try {
        const success = await Usuarios.login({ email: body.email, password: body.password, keep_session: body.keep_session, ip });
        res.header('Access-Control-Expose-Headers', 'Authorization');

        if (body.keep_session) {
            res.cookie('refresh', success.token_refresh, {
                httpOnly: true,
                secure: true,
                sameSite: 'None',
                maxAge: 24 * 60 * 60 * 90
            });
        }
        return res.header('Authorization', success.token).status(200).json(success);
    } catch (error) {
        return handleError(res, error.message || 'Contraseña o usuario incorrectos.', 400);
    }
};

// Cerrar sesión
exports.logout = async (req, res) => {
    const refreshToken = req.cookies['refresh'];

    if (refreshToken) {
        try {
            const { sesion_id } = jwt.verify(refreshToken.split(' ')[1], process.env.SECRET_REFRESH);
            await Sesiones.updateOne({ _id: sesion_id }, { status: false });
        } catch (error) {
            console.error("Error during logout:", error);
        }
    }

    res.clearCookie("refresh").status(200).send();
};

// Obtener el usuario logueado
exports.session = async (req, res) => {
    try {
        const user = await Usuarios.findById(req.user).select('-password').populate("rol_id");
        return res.status(200).json(user);
    } catch (error) {
        return handleError(res, 'Error retrieving logged user', 400);
    }
};

// Recuperación de contraseña
exports.recovery = async (req, res) => {
    try {
        const { email } = req.body;
        const { user, password } = await Usuarios.recoveryToken(email);

        const mail = new Mail({
            subject: 'Irkaplas - Recuperación de Contraseña',
            template: 'recovery',
            values: password.toObject(),
            user,
            attachments: [],
        });

        console.log('mail', mail)
        
        // ;
        console.log('mail result', await mail.send())
        return res.status(200).json({ success: true, message: "Check your email to proceed with the recovery" });
    } catch (error) {

        console.log('error', error)
        // this.select
        return handleError(res, error, 400);
    }
};

// Actualizar contraseña usando token
exports.updatePasswordTokenizer = async (req, res) => {
    try {
        const { email, password, token } = req.body;
        await Usuarios.updatePasswordTokenizer(email, password, base32.decode(token));

        return res.status(200).json({ success: true, message: "Password has been updated." });
    } catch (error) {
        return handleError(res, 'Error updating password', 400);
    }
};
