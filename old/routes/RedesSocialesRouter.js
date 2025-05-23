const express = require('express');

const RedesSocialesController = require('../app/controllers/RedesSocialesController');

const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware');

const { hasPermission, Permisos } = require('../app/Permissions');



const router = express.Router()
module.exports = router

    .get('/redes-sociales', [AuthorizationMiddleware, hasPermission(Permisos.redes_sociales.read)], RedesSocialesController.list)
    .post('/redes-sociales/cuentas', [AuthorizationMiddleware, hasPermission(Permisos.redes_sociales.read)], RedesSocialesController.facebookPages)
    .get('/redes-sociales/forms', [AuthorizationMiddleware, hasPermission(Permisos.redes_sociales.read)], RedesSocialesController.getForms)
    .delete('/redes-sociales/delete', [AuthorizationMiddleware, hasPermission(Permisos.redes_sociales.delete)], RedesSocialesController.delete)
    .put('/redes-sociales/relation', [AuthorizationMiddleware, hasPermission(Permisos.redes_sociales.read)], RedesSocialesController.relation)
    .put('/redes-sociales/proyecto', [AuthorizationMiddleware, hasPermission(Permisos.redes_sociales.update)], RedesSocialesController.proyecto)
    
    
    .post('/redes-sociales/bind', [AuthorizationMiddleware, hasPermission(Permisos.redes_sociales.read)], RedesSocialesController.bindSocialPage)
    .post('/redes-sociales/unbind', [AuthorizationMiddleware, hasPermission(Permisos.redes_sociales.read)], RedesSocialesController.unbindSocialPage)
    
    
    .get('/facebook/page', [AuthorizationMiddleware, hasPermission(Permisos.redes_sociales.read)], RedesSocialesController.getFacebookPageByProject)
    .post('/facebook/adaccounts', [AuthorizationMiddleware, hasPermission(Permisos.redes_sociales.read)], RedesSocialesController.getAddAccounts)
    
    
    .get('/redes-sociales/:red_social_id', [AuthorizationMiddleware, hasPermission(Permisos.redes_sociales.read)], RedesSocialesController.get)







