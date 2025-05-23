const express = require('express');
const RedesSocialesController = require('../app/controllers/RedesSocialesController');

const router = express.Router()
module.exports = router
    .post('/redes-sociales/prospecto', RedesSocialesController.prospectos)
    .get('/redes-sociales/prospecto', RedesSocialesController.prospectos)