//IMPORTACION DE LIBRERIAS
const cors = require('cors');
const dotenv = require('dotenv');
const express = require('express');
const fileupload = require("express-fileupload");
const requestIp = require('request-ip');

//Configura las variables del .env para acceder a ellas.
dotenv.config();

const FbRouter = require('./routes/FbRoutes')
const AuthRouter = require('./routes/AuthRouter')
const MailRouter = require('./routes/MailRouter')
const BitacoraRouter = require('./routes/BitacoraRouter')
const RolesRouter = require('./routes/RolesRouter')
const CitasRouter = require('./routes/CitasRouter')
const CorreosRouter = require('./routes/CorreosRouter')
const EstatusRouter = require('./routes/EstatusRouter')
const UsuariosRouter = require('./routes/UsuariosRouter')
const MessagesRouter = require('./routes/MessagesRouter')
const DashboardRouter = require('./routes/DashboardRouter')
const ProyectosRouter = require('./routes/ProyectosRouter')
const ProspectosRouter = require('./routes/ProspectosRouter')
const IndustriasRouter = require('./routes/IndustriasRouter')
const RedesSocialesRouter = require('./routes/RedesSocialesRouter');
const EmailTemplatesRouter = require('./routes/EmailTemplatesRouter')
const CostesProspectosRouter = require('./routes/CostesProspectosRouter')
const EmailTemplatesImageRouter = require('./routes/EmailTemplatesImageRouter')

const AutomatizacionesRouter = require('./routes/AutomatizacionesRouter')
const EmailHistorialRouter = require('./routes/EmailHistorialRouter')

const MessagesTemplatesRouter = require('./routes/MessagesTemplatesRouter')

module.exports = function ({ cookieParser }) {

	const app = express();

	//middlewares
	app.use(cookieParser)
	app.use(cors({
		origin: true,
		credentials: true,
		methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
		optionsSuccessStatus: 200
	}))
	var bodyParser = require('body-parser');

	app.use(bodyParser.json({ limit: '50mb' }));
	app.use(bodyParser.urlencoded({ extended: true }));
	app.use(express.static('public'))
	app.use(fileupload());
	app.use(requestIp.mw())

	//route inicio de prueba
	app.get('/', (request, response) => {
		response.send(' - originalUrl -  ')
	})



	//AGREGAR RUTAS AL SERVIDOR
	app.use(

		FbRouter,
		BitacoraRouter,
		MailRouter,
		AuthRouter,
		CitasRouter,
		RolesRouter,
		CorreosRouter,
		EstatusRouter,
		UsuariosRouter,
		MessagesRouter,
		DashboardRouter,
		ProyectosRouter,
		ProspectosRouter,
		IndustriasRouter,
		RedesSocialesRouter,
		CostesProspectosRouter,

		FbRouter,
		CitasRouter,
		RolesRouter,
		MessagesRouter,
		MailRouter,
		EmailTemplatesRouter,
		EmailTemplatesImageRouter,
		AutomatizacionesRouter,
		EmailHistorialRouter,
		
		MessagesTemplatesRouter
	)

	return app
}
