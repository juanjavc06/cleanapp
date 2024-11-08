const jwt = require('jsonwebtoken');
const Usuarios = require('../models/users.model');
const Sesiones = require('../models/sesiones.model'); // Asumiendo que Sesiones es un modelo que no estaba incluido

async function TokenVerify(token, secret) {
    try {
        const decode = jwt.verify(token, secret);
        return [null, decode];
    } catch (err) {
        return [err, null];
    }
}

/**
 * Middleware para verificar si el token enviado para la solicitud es válido.
 * @param {Object} request - Petición enviada desde el front al servidor.
 * @param {Object} response - Respuesta desde el servidor al front end.
 * @param {Function} next - Función para pasar al siguiente middleware.
 */
module.exports = async function (request, response, next) {
    let token = request.header('Authorization')?.split(' ')[1] || 
                request.query.Authorization || 
                request.query.authorization;


    // console.log(token)
    if (!token) {
        return response.status(401).json({ message: 'Token no proporcionado.' });
    }

    token = token.replace('Bearer ', '')

    // Desencriptamos el token de validación
    const [tokenError, decodeToken] = await TokenVerify(token, process.env.SECRET);
    let user_id = null;
    let refreshToken = false;

    if (decodeToken) {
        user_id = decodeToken._id;
    } else if (request.cookies['refresh']) {
        const [refreshTokenError, decodeRefreshToken] = await TokenVerify(request.cookies['refresh'].split(' ')[1], process.env.SECRET_REFRESH);

        if (decodeRefreshToken) {
            const { _id, sesion_id } = decodeRefreshToken;
            const sesion = await Sesiones.findOne({ _id: sesion_id, vencimiento: { $gte: new Date() }, status: true });
            
            if (!sesion) {
                return response.status(401).json({ message: 'Sesión inválida o expirada.' });
            }

            user_id = _id;
            refreshToken = true;
        } else {
            return response.status(401).json(refreshTokenError);
        }
    } else {
        return response.status(401).json(tokenError);
    }
    const usuario = await Usuarios.findOne({ _id: user_id }).select('-password').populate('rol_id');

    if (!usuario) {
        return response.status(404).json({ message: 'Usuario no encontrado.' });
    }

    if (refreshToken) {
        const newToken = jwt.sign({ _id: user_id }, process.env.SECRET, { expiresIn: process.env.SECRET_TIME_VALID });
        response.header('Access-Control-Expose-Headers', 'Authorization')
                .header('Authorization', `Bearer ${newToken}`);
    }

    request.user = usuario;
    next();
};
