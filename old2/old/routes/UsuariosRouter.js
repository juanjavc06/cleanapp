const express = require('express');
const UsuariosController = require('../app/controllers/UsuariosController');
const router = express.Router();
const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware');
const { hasPermission, Permisos } = require('../app/Permissions');




module.exports = router
    .get('/usuarios',               [AuthorizationMiddleware, ], UsuariosController.list)
    .get('/usuario/:usuario_id',    [AuthorizationMiddleware, ], UsuariosController.get)
    .post('/usuario',               [AuthorizationMiddleware, ], UsuariosController.add)
    .put('/usuario',                [AuthorizationMiddleware, ], UsuariosController.update)
    .delete('/usuario/:usuario_id', [AuthorizationMiddleware, ], UsuariosController.delete)
    .put('/usuarios/password',      [AuthorizationMiddleware, ], UsuariosController.updatePassword)
    .get('/asesores',               [AuthorizationMiddleware, ], UsuariosController.asesoresList )
