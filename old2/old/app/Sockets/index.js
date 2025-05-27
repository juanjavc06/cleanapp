const router = require("socket.io-events")();
const fs = require('fs');
const { Server } = require("socket.io");
const ValidateSession = require("../middlewares/ValidateSession")

const ChatController = require('./ChatController')
const ActualizacionesController = require('./ActualizacionesController')
const ProspectosControllerSockets = require('./ProspectosControllerSockets');


router.on('/admin/*', ValidateSession);





//CONTROLADORES
let io;
let sockets = {}
if (!fs.existsSync('./storage/uploads')) {
    fs.mkdirSync('./storage/uploads', { recursive: true })
}


/**
 *
 *
 * @param {*} https
 * @param {*} app
 * @param {*} { cookieParser }
 * @returns
 */
function serverSocket(https, app, { cookieParser }) {

    io = new Server(https, {
        cors: {
            origin: true,
            credentials: true,
            methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
            optionsSuccessStatus: 200
        },
    });

    app.io = io
    app.sockets = sockets

    //Parseamos las cookies que tenga express
    io.use((socket, next) => cookieParser(socket.request, socket.request.res, next))
    io.use(router)
    io.on('connect', (socket) => {
        console.log('connnect',)

        ChatController(io, socket);
        ActualizacionesController(io, socket)
        ProspectosControllerSockets(io, socket)
    })
    io.on('disconnect', (socket) => {
        delete app.sockets[socket.user?._id]
    })
    return io
}


module.exports = {
    serverSocket,
    sockets,
    io,
} 