//LOGIN VALIDACION Y GENERACION DE JWT
const express = require('express')
const AuthController = require('../app/controllers/AuthController.js');

const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware');
const router = express.Router();

module.exports = router
    .post('/login',                   AuthController.login)
    .put('/password/recovery/update', AuthController.updatePasswordTokenizer)
    .put('/password/recovery',        AuthController.recovery)
    .put('/password/update',         [AuthorizationMiddleware,], AuthController.updatePassword)
    .get('/user/logged',             [AuthorizationMiddleware],AuthController.userLogged)
    ;

