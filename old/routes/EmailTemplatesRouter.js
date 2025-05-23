const express = require('express');

const EmailTemplatesController = require('../app/controllers/EmailTemplatesController');
const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware');



const emailTemplatesController = new EmailTemplatesController()


const router = express.Router();


module.exports = router
    .post('/email-templates/send',  [AuthorizationMiddleware], emailTemplatesController.send)
    .get('/email-templates',     [AuthorizationMiddleware], emailTemplatesController.list)
    .get('/email-templates/:_id',[AuthorizationMiddleware], emailTemplatesController.get)
    .post('/email-templates',    [AuthorizationMiddleware], emailTemplatesController.add)
    .put('/email-templates/:_id',     [AuthorizationMiddleware], emailTemplatesController.update)
    .delete('/email-templates/:_id',  [AuthorizationMiddleware], emailTemplatesController.delete)
    
    
