const express = require('express');

const EmailTemplatesImageController = require('../app/controllers/EmailTemplatesImageController');
const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware');



const emailTemplatesImageController = new EmailTemplatesImageController()


const router = express.Router();


module.exports = router
    .get('/email-templates-images/:_id', emailTemplatesImageController.get)
    .post('/email-templates-images', [AuthorizationMiddleware], emailTemplatesImageController.add)
    .delete('/email-templates-images/:_id',  [AuthorizationMiddleware], emailTemplatesImageController.delete)


