const express = require('express');
const EmailHistorialController = require('../app/controllers/EmailHistorialController')
const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware')

let emailHistorialController = new EmailHistorialController()

const router = express.Router();

module.exports = router
    .get('/emails/history', [AuthorizationMiddleware], emailHistorialController.list)





