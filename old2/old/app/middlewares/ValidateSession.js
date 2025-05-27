const jwt = require('jsonwebtoken');
const Usuarios = require('../../models/usuarios');
const Sesiones = require('../../models/sesiones');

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
module.exports = {
    ValidateSession: async function (socket, args, next) {

        let token = socket?.sock?.handshake?.headers?.authorization
        let refreshCookie = socket?.sock?.request?.cookies['refresh']
    
        //Desencriptamos el token de validación
        let [ tokenError, decodeToken ] = await TokenVerify(token?.split(' ')[1], process.env.SECRET)
        let user_id = null        
        //Si el token es valido
        if (decodeToken) {
            user_id = decodeToken?._id
        } else {
            //Si el token está vencido y hay una cookie en el servidor
            if (refreshCookie) {
                let [refreshTokenError, decodeRefreshToken ] = await TokenVerify(refreshCookie.split(' ')[1], process.env.SECRET_REFRESH)
                if (decodeRefreshToken) {
                    let {_id, sesion_id} = decodeRefreshToken
                    let sesion = await Sesiones.findOne({ _id: sesion_id, vencimiento: { $gte: new Date() }, status: true })
                    if (sesion == null) 
                        return next(new Error("Sesión Invalida"))
                    user_id = _id
                } else {
                    console.log("REFRESH TOKEN", refreshTokenError)
                    return next(new Error(refreshTokenError))
                }
            } else {
                console.log("TOKEN ERROR", tokenError)
                return next(new Error(tokenError))
            }
        }    
        let usuario = await Usuarios.findOne({ _id: user_id })
            .select('-password')
            .populate("rol_id")
    
        if (usuario == null)
            return next(new Error("Sesión Invalida"))

        if (!socket.sock.rooms.has(String(usuario._id))) 
            socket.sock.join(String(usuario._id))
        
        socket.sock.user = usuario
        next();
    },
    validateToken: function (token) {
        try {
            return jwt.verify(token.split(' ')[1], process.env.SECRET);
        } catch (e) {
            return null
        }
    }
};