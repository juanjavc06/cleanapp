const express = require('express');

const CitasController = require('../app/controllers/CitasController');
const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware');

const router = express.Router();


let citasController = new CitasController()
module.exports = router
    .get('/citas/dias',                                    citasController.getDiasDisponibles)
    .post('/citas/id',          [AuthorizationMiddleware], CitasController.get)
    .post('/citas/add',         [AuthorizationMiddleware], CitasController.add)
    .post('/citas/calendario',  [AuthorizationMiddleware], CitasController.getCalendario)
    .put('/citas/update',       [AuthorizationMiddleware], CitasController.update)
    .delete('/citas/delete',    [AuthorizationMiddleware], CitasController.delete)
    .put('/citas/feedback',  [AuthorizationMiddleware], CitasController.feedback)






