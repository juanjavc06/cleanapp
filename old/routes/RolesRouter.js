//LIBRERIAS
const express = require('express');
//CONTROLADOR
const RolesController = require('../app/controllers/RolesController');
//MIDDLEWARES
const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware');
const { hasPermission, Permisos } = require('../app/Permissions');


const router = express.Router()

module.exports = router
    .get('/roles/permisos', [AuthorizationMiddleware], RolesController.permissions)
    
    .get('/roles',          [AuthorizationMiddleware, hasPermission(Permisos.roles.read)],   RolesController.list)
    .get('/roles/:rol_id',  [AuthorizationMiddleware, hasPermission(Permisos.roles.read)],   RolesController.get)
    .post('/roles',         [AuthorizationMiddleware, hasPermission(Permisos.roles.create)], RolesController.add)
    .put('/roles',          [AuthorizationMiddleware, hasPermission(Permisos.roles.edit)],   RolesController.update)
    .delete('/roles',       [AuthorizationMiddleware, hasPermission(Permisos.roles.delete)], RolesController.delete)