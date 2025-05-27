
/**
 *
 *
 * @param {*} io
 * @param {*} socket
 */
module.exports = function Chat(io, socket) {

    /**
    * 
    * @on /admin/messagebird/chat/join
    * @description Entrar a la sala del chat
    * @param id_conversacion WhatsApp id
    */
    socket.on('/admin/messagebird/chat/join', async function (id_conversacion) {
        console.log('----------------- ',)
        console.log('/admin/messagebird/chat/join ', id_conversacion)
        console.log('----------------- ',)

        ////Si no hay sockets para el chat se agrega un arreglo de sockets.
        if (id_conversacion != null) {
            socket.join(`${id_conversacion}`);
            io.in(`${id_conversacion}`).emit('mb_successful', id_conversacion)
        }
        else {
            socket.emit("error", {
                error_code: "Not Found",
                message: "Error entrar al chat del prospecto, no se encontro"
            })

        }

    })

    socket.on('/admin/messagebird/chat/leave', async function (id_conversacion) {
        console.log('-------------------------------')
        console.log('/admin/messagebird/chat/leave', id_conversacion)
        console.log('-------------------------------')
        socket.leave(`${id_conversacion}`)
    })

}
