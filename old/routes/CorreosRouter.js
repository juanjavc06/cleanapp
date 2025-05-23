const express = require('express');

const CorreosController = require('../app/controllers/CorreosController');
const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware');

const correos = new CorreosController()
const router = express.Router();


module.exports = router
    .post('/correo/test',    	[AuthorizationMiddleware], correos.testEmail)
    .get('/correos',     		[AuthorizationMiddleware], correos.list)
    .get('/correo/:correo_id',	[AuthorizationMiddleware], correos.get)
    .post('/correo',    		[AuthorizationMiddleware], correos.add)
    .put('/correo',     		[AuthorizationMiddleware], correos.update)
    .delete('/correo',  		[AuthorizationMiddleware], correos.delete)
    
    
