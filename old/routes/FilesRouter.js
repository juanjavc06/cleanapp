const express = require('express');

const FilesController = require('../app/controllers/FilesController');
const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware');

const router = express.Router();


module.exports = router

    .get('/upload/:filename', FilesController.get)
    .post('/upload/add', FilesController.add)
    .post('/upload/add64',[AuthorizationMiddleware],FilesController.add64)
    .post('/upload/delete',[AuthorizationMiddleware], FilesController.delete)