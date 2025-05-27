const express = require('express');

const DashboardController = require('../app/controllers/DashboardController');
const OverviewController = require('../app/controllers/OverviewController');

const AuthorizationMiddleware = require('../app/middlewares/AuthorizationMiddleware.js');
const { hasPermission, Permisos } = require('../app/Permissions');

const router = express.Router();


module.exports = router
    .get('/dashboard/prospectos-actuales', [AuthorizationMiddleware, hasPermission(Permisos.dashboard)], DashboardController.getProspectoActuales)
    .get('/dashboard/ventas-proyecto',     [AuthorizationMiddleware, hasPermission(Permisos.dashboard)], DashboardController.getVentasPorProyecto)
    .get('/dashboard/fuente-prospectos',   [AuthorizationMiddleware, hasPermission(Permisos.dashboard)], DashboardController.getFuentedeProspectos)
    .get('/dashboard/prospectos',      [AuthorizationMiddleware, hasPermission(Permisos.dashboard)], DashboardController.getProspectosPlazo)
    .get('/dashboard/prospectos/vendedores',      [AuthorizationMiddleware, hasPermission(Permisos.dashboard)], DashboardController.getProspectosVendedores)

    .get('/overview',      [AuthorizationMiddleware, hasPermission(Permisos.dashboard)], OverviewController.overview)

