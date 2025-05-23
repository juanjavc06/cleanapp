const express = require('express');

const CostesProspectosController = require('../app/controllers/CostesProspectosController');
const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware');


const router = express.Router();


module.exports = router
    .get('/costos_prospectos',          [AuthorizationMiddleware], CostesProspectosController.list)
    .get('/costos_prospecto/:id',       [AuthorizationMiddleware], CostesProspectosController.get)
    .post('/costos_prospecto',    		[AuthorizationMiddleware], CostesProspectosController.add)
    .put('/costos_prospecto',     		[AuthorizationMiddleware], CostesProspectosController.update)
    .delete('/costos_prospecto/:id',  	[AuthorizationMiddleware], CostesProspectosController.delete)
    
    
