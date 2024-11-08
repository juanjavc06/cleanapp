

const express = require('express');

const RolesController = require('../controllers/roles.controller');
const AuthorizationMiddleware = require('../middlewares/session.middleware');

const router = express.Router();


const { hasPermission, Permisos } = require('../config/permissions');

router.get('/roles/permisos', [AuthorizationMiddleware], RolesController.permissions)
router.get('/roles', [AuthorizationMiddleware, hasPermission(Permisos.roles.read)], RolesController.list)
router.get('/roles/:rol_id', [AuthorizationMiddleware, hasPermission(Permisos.roles.read)], RolesController.get)

router.post('/roles', [AuthorizationMiddleware, hasPermission(Permisos.roles.create)], RolesController.save)

// router.put('/roles', [AuthorizationMiddleware, hasPermission(Permisos.roles.edit)], RolesController.update)

router.delete('/roles/:rol_id', [AuthorizationMiddleware, hasPermission(Permisos.roles.delete)], RolesController.delete)
router.post('/roles/delete-many', [AuthorizationMiddleware, hasPermission(Permisos.roles.delete)], RolesController.deleteMultiple)


module.exports = router

