const express = require('express');
const router = express.Router();
const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware');
const { hasPermission, Permisos } = require('../app/Permissions');




const MailController = require('../app/controllers/MailController');
const mailController = new MailController()


module.exports = router
    .get('/correo-electronico/test', [AuthorizationMiddleware,], mailController.test)

