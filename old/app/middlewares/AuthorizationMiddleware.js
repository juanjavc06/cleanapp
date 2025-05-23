const jwt = require('jsonwebtoken');
const Usuarios = require('../../models/usuarios')
const Sesiones = require('../../models/sesiones')


async function TokenVerify(...args) {
    return new Promise((resolve) => {

        let error = null;
        let decode = null
        try {
            decode = jwt.verify(...args);
        } catch (err) {
            error = err
        }
        resolve([error, decode])
    })
}

/**
 * @function
 * Verifica si el token enviado para la solicitud es valido
 * @request qpeticion enviado desde el front al servidor
 * @respuesta Respuesta desde el servidor al front end
 *
 */
module.exports = async function (request, response, next) {

    let token = request.header('Authorization');
    if (!token)
        token = request.query.Authorization || request.query.athorization

    // console.log('token', token)
    //Desencriptamos el token de validación
    let [tokenError, decodeToken] = await TokenVerify(token?.split(' ')[1], process.env.SECRET)
    let user_id = null
    let sesion_id = null
    let refreshToken = false;

    let error
    //Si el token es valido
    if (decodeToken) {
        user_id = decodeToken?._id
        sesion_id = decodeToken?.sesion_id
    } else {
        //Si el token está vencido y hay una cookie en el servidor
        error = tokenError
        if (request.cookies['refresh']) {

            let [refreshTokenError, decodeRefreshToken] = await TokenVerify(request.cookies['refresh'].split(' ')[1], process.env.SECRET_REFRESH)
            if (decodeRefreshToken) {
                let { _id, sesion_id } = decodeRefreshToken

                user_id = _id
                sesion_id = decodeToken?.sesion_id

                refreshToken = true

                error = refreshTokenError
            } else {
                error = refreshTokenError
                return response.status(401).json(refreshTokenError)
            }
        } else {
            error = tokenError
            return response.status(401).json(tokenError)
        }
    }

    //Validamos que la sesión del cliente sea valida
    let sesion = await Sesiones.findOne({ _id: sesion_id, vencimiento: { $gte: new Date() }, status: true })
    if (sesion == null)
        return response.status(401).json(error || "La sesión ha caducado")

    const user = await Usuarios.findOne({ _id: user_id }).select('-password').populate('rol_id');

    // console.log('user mm', user)
    if (!user)
        return response.status(401).json('El token de sesión es invalido')

    if (refreshToken)
        response
            .header('Access-Control-Expose-Headers', 'Authorization')
            .header('Authorization', 'Bearer ' + jwt.sign({ _id: user._id }, process.env.SECRET, { expiresIn: process.env.SECRET_TIME_VALID }))

    request.user = user;

    next();
}