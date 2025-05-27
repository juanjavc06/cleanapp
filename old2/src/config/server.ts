import express from 'express';
import { PORT } from './consts';


import cors from 'cors';
import cookieParser from 'cookie-parser';
import bodyParser from 'body-parser';
import fileupload from 'express-fileupload';



import roleRouter from '../modules/auth/routers/role.router';


import contactRouter from '../modules/contacts/contact.router';
import spaceRouter from '../modules/spaces/space.router';


export function startApplication({ cookieParser }: { cookieParser: cookieParser }): express.Express {
    const app = express();

    //middlewares
    app.use(cookieParser);
    app.use(
        cors({
            origin: true,
            credentials: true,
            methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
            optionsSuccessStatus: 200,
        })
    );
    var bodyParser = require("body-parser");
    app.use(bodyParser.json({ limit: "50mb" }));
    app.use(bodyParser.urlencoded({ extended: true }));
    app.use(express.static("public"));
    app.use(fileupload({ limit: "50mb" }));

    //route inicio de prueba
    app.get("/", (request, response) => {
        console.log("request", request.cookies);
        response.send(" - originalUrl -  ");
    });

    //AGREGAR RUTAS AL SERVIDOR
    app.use(
        '/api',
        contactRouter,
        spaceRouter,
        roleRouter
    );
    return app;
}



// //IMPORTACION DE LIBRERIAS
// const cors = require("cors");
// const dotenv = require("dotenv");
// const express = require("express");
// const fileupload = require("express-fileupload");

// //Configura las variables del .env para acceder a ellas.
// dotenv.config();


// // const AuthRouter = require("../routers/auth.router");
// // const RolesRouter = require("../routers/roles.router");
// // const UsuariosRouter = require("../routers/usuarios.router");
// // const ProductosRouter = require("../routers/productos.router");


// module.exports = function ({ cookieParser }) {
//   const app = express();

//   //middlewares
//   app.use(cookieParser);
//   app.use(
//     cors({
//       origin: true,
//       credentials: true,
//       methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
//       optionsSuccessStatus: 200,
//     })
//   );
//   var bodyParser = require("body-parser");
//   app.use(bodyParser.json({ limit: "50mb" }));
//   app.use(bodyParser.urlencoded({ extended: true }));
//   app.use(express.static("public"));
//   app.use(fileupload());

//   //route inicio de prueba
//   app.get("/", (request, response) => {
//     console.log("request", request.cookies);
//     response.send(" - originalUrl -  ");
//   });

//   //AGREGAR RUTAS AL SERVIDOR
//   // app.use(
//   //   AuthRouter,
//   //   RolesRouter,
//   //   UsuariosRouter,
//   //   ProductosRouter
//   // );
//   return app;
// };
