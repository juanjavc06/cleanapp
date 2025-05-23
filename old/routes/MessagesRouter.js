const express = require('express');
const MensajesController = require('../app/controllers/MBHTTPController');
const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware');

const mbWebhookSignatureJwt = require('messagebird/lib/webhook-signature-jwt');
const verifySignature = new mbWebhookSignatureJwt.ExpressMiddlewareVerify(process.env.MESSAGE_BIRD);

const router = express.Router();


module.exports = router
    .get('/mensajes/conversacion',          [AuthorizationMiddleware], MensajesController.getConversationMessages)
    .post('/mensajes/conversacion/reply',   [AuthorizationMiddleware], MensajesController.replyConversation)
    .post('/mensajes/conversacion/start',   [AuthorizationMiddleware], MensajesController.startConversation)
    .post('/mensajes/conversacion/send',    [AuthorizationMiddleware], MensajesController.sendMessage)
    .post('/webhook',                                                  MensajesController.conversationsWebhookAPI)
    .post('/configurar-webhook',            [AuthorizationMiddleware], MensajesController.Customwebhook)
    // .get('/listar-webhook',                  MensajesController.GetAllWebhooks)

   


    

