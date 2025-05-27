const express = require('express');
const IndustriasController = require('../app/controllers/IndustriasController');
const router = express.Router();

const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware.js');

module.exports = router
    .post('/industrias/add',      [AuthorizationMiddleware,], IndustriasController.add)
    .put('/industrias/update',    [AuthorizationMiddleware,], IndustriasController.update)
    .delete('/industrias/delete', [AuthorizationMiddleware,], IndustriasController.delete)
    .post('/industrias/id',       [AuthorizationMiddleware,], IndustriasController.get)
    .get('/industrias',           [AuthorizationMiddleware,], IndustriasController.list)
