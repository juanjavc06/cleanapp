
const express = require('express');

const AuthController = require('../controllers/auth.controller');
const AuthorizationMiddleware = require('../middlewares/session.middleware');

const router = express.Router();

// Definición de rutas con sus controladores y middlewares correspondientes
router.post('/login', AuthController.login);
router.get('/logout', AuthController.logout);
router.put('/password/recovery/update', AuthController.updatePasswordTokenizer);
router.put('/password/recovery', AuthController.recovery);
router.get('/session', AuthorizationMiddleware, AuthController.session);

module.exports = router