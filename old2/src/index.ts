
import CookieParser from "cookie-parser";
import http from "http";
import fs from "fs";
import https from "https";
import readline from "readline";
import { startApplication } from "./config/server";
import { db } from "./config/db";
import { PORT, SECURE_SSL, HOSTS } from "./config/consts";


let cookieParser: CookieParser = CookieParser(process.env.SECRET_COOKIE)


const app = startApplication({ cookieParser });

db.once('open', function () {
    console.log('Conexion abierta a la base de datos: ', db.name)
});
db.on('error', console.error.bind(console, 'Error de conexion en la base de datos.'));

// //Creamos la aplicacion HTTP
let httpServer = null;

if (SECURE_SSL) {
    let options = {
        key: fs.readFileSync('/etc/letsencrypt/live/example.blah.software/privkey.pem'),
        cert: fs.readFileSync('/etc/letsencrypt/live/example.blah.software/cert.pem'),
        ca: fs.readFileSync('/etc/letsencrypt/live/example.blah.software/chain.pem')
    };
    httpServer = https.createServer(options, app);
    httpServer.listen(PORT, () => {
        console.log('HTTPS Server running on hosts ' +  HOSTS);
        console.log('HTTPS Server running on port ' + PORT);
    });
} else {
    httpServer = http.createServer(app);
    httpServer.listen(PORT, () => {
        console.log('HTTP Server running on hosts ' + HOSTS);
        console.log('HTTP Server running on port ' + PORT);
    });
}


export const httpServerInstance : http.Server = httpServer;

// const readline = require("readline");
// const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

// //Seeder para actualizar los permisos de Duenos y Admins
// //require('./seeders/permisos_dueno.seeder').seeder()
// //require('./seeders/index')()
