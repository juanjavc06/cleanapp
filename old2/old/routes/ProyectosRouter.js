const express = require('express');
const CitasController = require('../app/controllers/CitasController');
const router = express.Router();

const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware');
const { hasPermission, Permisos } = require('../app/Permissions');


const ProyectosController = require('../app/controllers/ProyectosController');

const proyectosController = new ProyectosController()


module.exports = router
    .get('/proyectos/get-colores', proyectosController.getColores)
    .get('/proyectos', [AuthorizationMiddleware], proyectosController.list)
    .get('/proyectos/image/:proyecto_id', proyectosController.get)
    .get('/proyectos/:proyecto_id', [AuthorizationMiddleware], proyectosController.get)
    .post('/proyectos', [AuthorizationMiddleware], proyectosController.add)
    .put('/proyectos/:proyecto_id', [AuthorizationMiddleware], proyectosController.update)
    .delete('/proyectos', [AuthorizationMiddleware, hasPermission(Permisos.proyectos.delete)], proyectosController.delete)
