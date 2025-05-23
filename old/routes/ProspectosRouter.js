const express = require('express');
const ProspectosController = require('../app/controllers/ProspectosController');
const router = express.Router();

const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware.js');
const { hasPermission, Permisos } = require('../app/Permissions');

module.exports = router
    .get('/prospectos',              [AuthorizationMiddleware], ProspectosController.list)
    .post('/prospectos/add',         [AuthorizationMiddleware, hasPermission(Permisos.prospectos.create)], ProspectosController.add)
    .post('/prospectos/update',      [AuthorizationMiddleware], ProspectosController.update)
    .post('/prospectos/orden',       [AuthorizationMiddleware, hasPermission(Permisos.prospectos.edit)], ProspectosController.ordenar)

    .post('/prospectos/csv',         [AuthorizationMiddleware, hasPermission(Permisos.prospectos.read)], ProspectosController.csv)
    .get('/prospectos/id',           [AuthorizationMiddleware, hasPermission(Permisos.prospectos.read)], ProspectosController.get)
    .post('/prospectos/delete',      [AuthorizationMiddleware, hasPermission(Permisos.prospectos.delete)], ProspectosController.delete)
    .post('/prospectos/update/many', [AuthorizationMiddleware, hasPermission(Permisos.prospectos.edit)], ProspectosController.updateMany)
    .post('/prospectos/file',                        ProspectosController.files)
    .get('/prospectos/:prospecto_id/file/:filename/', ProspectosController.getFile)
 
    .get('/prospectos/citas/:prospecto_id',        [AuthorizationMiddleware], ProspectosController.getLastCita)

    .post('/contact', [], ProspectosController.contactForm)




