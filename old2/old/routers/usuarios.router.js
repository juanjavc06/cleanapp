const express = require('express');


const UsuariosController = require('../controllers/users.controller');


const router = express.Router();
const AuthorizationMiddleware = require('../middlewares/session.middleware');
const { hasPermission, Permisos } = require('../config/permissions');

router.get    ('/usuarios',                    [AuthorizationMiddleware, hasPermission(Permisos.usuarios.read)], UsuariosController.list)
router.post   ('/usuarios',                    [AuthorizationMiddleware], UsuariosController.save)
// router.put    ('/usuarios',                    [AuthorizationMiddleware, hasPermission(Permisos.usuarios.edit)], UsuariosController.update)
// router.post   ('/usuarios/delete-many',                    [AuthorizationMiddleware, hasPermission(Permisos.usuarios.delete)], UsuariosController.delete)
// router.put    ('/usuarios/password',           [AuthorizationMiddleware, hasPermission(Permisos.usuarios.update_password)], UsuariosController.updatePassword)

router.delete ('/usuarios/:usuario_id',                    [AuthorizationMiddleware, hasPermission(Permisos.usuarios.delete)], UsuariosController.delete)
router.get    ('/usuarios/avatar/:usuario_id', [AuthorizationMiddleware, hasPermission(Permisos.usuarios.read)], UsuariosController.get)
router.get    ('/usuarios/:usuario_id',        [AuthorizationMiddleware, hasPermission(Permisos.usuarios.read)], UsuariosController.get)

module.exports = router