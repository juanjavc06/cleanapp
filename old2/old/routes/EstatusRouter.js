const express = require('express');

const EstatusController = require('../app/controllers/EstatusController');
const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware');
const { hasPermission,Permisos } = require('../app/Permissions');

const router = express.Router();



let estatusController = new EstatusController()


module.exports = router
    .get('/estatus',                    [AuthorizationMiddleware], estatusController.list)
    .get('/estatus/projects',           [AuthorizationMiddleware], estatusController.estatusListProyecto)



