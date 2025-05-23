const express = require('express');
const MBTemplatesController = require('../app/controllers/MBTemplatesController');
const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware');


const router = express.Router();
const MBT = new MBTemplatesController()


module.exports = router
    .get('/mb-templates',      [AuthorizationMiddleware], MBT.list)
    .post('/mb-template',      [AuthorizationMiddleware], MBT.create)
    .get('/mb-template/:name', [AuthorizationMiddleware], MBT.get)
    .get('/mb-template/:name', [AuthorizationMiddleware], MBT.delete)







