const express = require('express');
const AutomatizacionesController = require('../app/controllers/AutomatizacionesController');
const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware');
const { hasPermission, Permisos } = require('../app/Permissions');

const router = express.Router()

module.exports = router
    .get('/automatizaciones',      [AuthorizationMiddleware,hasPermission(Permisos.automatizaciones.read)],  AutomatizacionesController.list)
    .get('/automatizacion',        [AuthorizationMiddleware,hasPermission(Permisos.automatizaciones.read)],  AutomatizacionesController.get)
    .post('/automatizacion',      [AuthorizationMiddleware,hasPermission(Permisos.automatizaciones.create)], AutomatizacionesController.add)
    .delete('/automatizacion', [AuthorizationMiddleware,hasPermission(Permisos.automatizaciones.delete)], AutomatizacionesController.delete)
    .put('/automatizacion/:_id',     AutomatizacionesController.update)

    .get('/automatizaciones/acciones',  AutomatizacionesController.acciones)
    .get('/automatizaciones/eventos',   AutomatizacionesController.eventos)
