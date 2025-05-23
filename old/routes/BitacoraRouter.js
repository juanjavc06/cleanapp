const express = require('express')
const BitacoraController = require('../app/controllers/BitacoraController')
const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware')
const { hasPermission, Permisos } = require('../app/Permissions');

const router = express.Router()

let bitacoraController = new BitacoraController()

module.exports = router
    .get('/bitacora',              [AuthorizationMiddleware,hasPermission(Permisos.bitacora.read)], bitacoraController.list)
    .get('/bitacora/:bitacora_id', [AuthorizationMiddleware,hasPermission(Permisos.bitacora.read)], bitacoraController.get)