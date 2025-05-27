const http = require('http');
const fs = require('fs');
const https = require('https');
let cookieParser = require("cookie-parser")(process.env.SECRET_COOKIE)

const app = require('./config/app')({ cookieParser });
const db = require('./config/db');

//Puerto en el que se ejecuta el servidor
const PORT = process.env.PORT;

//CONEXION A LA BASE DE DATOS
db.once('open', function () {
    console.log('Conexion abierta a la base de datos: ', db.name)
});
db.on('error', console.error.bind(console, 'Error de conexion en la base de datos.'));


//Creamos la aplicacion HTTP
let httpServer = null;


/**
 * Creamos la aplicacion y esperamos respuesta del servidor.
 */
if (require('./package.json').ssl) {
    /**
     * Importamos las llaves
     */
    let options = {
        key: fs.readFileSync('/etc/letsencrypt/live/example.blah.software/privkey.pem'),
        cert: fs.readFileSync('/etc/letsencrypt/live/example.blah.software/cert.pem'),
        ca: fs.readFileSync('/etc/letsencrypt/live/example.blah.software/chain.pem')
    };

    httpServer = https.createServer(options, app);
    httpServer.listen(PORT, () => {
        console.log('HTTPS Server running on port ' + PORT);
    });
} else {
    httpServer = http.createServer(app);
    httpServer.listen(PORT, () => {
        console.log('HTTP Server running on port ' + PORT);
    });
}

const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

//Seeder para actualizar los permisos de Duenos y Admins
//require('./seeders/permisos_dueno.seeder').seeder()
//require('./seeders/index')()
