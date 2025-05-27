//IMPORTACION DE LIBRERIAS
const http = require('http');
const fs = require('fs');
const https = require('https');

//IMPORTACION DE MODULOS
let cookieParser = require("cookie-parser")(process.env.SECRET_COOKIE)
const moment = require('moment-timezone')

moment.tz.setDefault("America/Mexico_City")

const app = require('./app')({ cookieParser });
const db = require('./database');

//Puerto en el que se ejecuta el servidor
const PORT = process.env.PORT;

if (!fs.existsSync("./storage/uploads"))
    fs.mkdirSync("./storage/uploads", { recursive: true })

if (!fs.existsSync("./storage/vouchers"))
    fs.mkdirSync("./storage/vouchers", { recursive: true })



//CONEXION A LA BASE DE DATOS
db.once('open', function () {
    console.log('Conexion abierta a la base de datos: ', db.name)
});
db.on('error', console.error.bind(console, 'Error de conexion en la base de datos.'));


//Creamos la aplicacion HTTP
let httpServer = null


/**
 * Creamos la aplicacion y esperamos respuesta del servidor.
 */
if (require('./package.json').ssl) {
    /**
     * Importamos las llaves
     */
    let options = {
        key: fs.readFileSync('/etc/letsencrypt/live/humanistics.blah.software/privkey.pem'),
        cert: fs.readFileSync('/etc/letsencrypt/live/humanistics.blah.software/cert.pem'),
        ca: fs.readFileSync('/etc/letsencrypt/live/humanistics.blah.software/chain.pem')
    }

    httpServer = https.createServer(options, app);
    httpServer.listen(PORT, () => {
        console.log('HTTPS Server running on port ' + PORT);
    })
} else {
    httpServer = http.createServer(app);
    httpServer.listen(PORT, () => {
        console.log('HTTP Server running on port ' + PORT);
    });
}

require('./app/Sockets/index').serverSocket(httpServer, app, { cookieParser })

//PREGUNTAR POR LOS SEEDERS
require('./database/seeders')()

