const mongoose = require('mongoose')
const nodemailer = require('nodemailer')
const Bitacora = require('../../models/bitacora');
const Correos = require('../../models/correos');
const { ObjectId } = mongoose.Types;

/**
 * @class CorreosController
 * @description
 */
class CorreosController {


    /**
          *
          * @method add
          * @memberof CorreosController
          * @description Añade un nuevo correo a la BD
          */
    add = async ({ body, user }, response) => {
        console.log("body create", body);

        let correo = new Correos(body)

        correo.encryptPassword(body.password)
        correo.save()
            .then(async (email) => {
                await Bitacora.create({
                    accion: 'Create',
                    usuario: user?._id,
                    objecto: email._id,
                    coleccion: 'correos',
                    descripcion: `${user?.nombre ?? ''} creo el correo ${email.nombre}`
                })
                return response.status(200).json(email)
            })
            .catch(error => {
                console.log("error", error);
                response.status(400).json({ message: "No se registro el correo" })
            })
    }


    /**
          * @method update
          * @memberof CorreosController
          * @description Añade un nuevo correo a la BD
          */
    update = async ({ body, user }, response) => {
        console.log("body update", body);
        Correos.findOne({ _id: body.correo_id })
            .then(async correo => {
                // console.log('correo', correo.descryptPassword());
                if (body.nombre) correo.nombre = body.nombre
                if (body.user) correo.user = body.user
                if (body.password) correo.encryptPassword(body.password)
                if (body.smtp_host) correo.smtp_host = body.smtp_host
                if (body.port) correo.port = body.port
                if (body.params) correo.params = body.params
                if (body.from) correo.from = body.from
                if (body.proyectos_id) correo.proyectos_id = body.proyectos_id

                await correo.save()

                await Bitacora.create({
                    accion: 'Update',
                    usuario: user?._id,
                    objecto: correo._id,
                    coleccion: 'correos',
                    descripcion: `${user?.nombre ?? ''} actualizó el correo ${correo.nombre}`
                })

                return response.status(200).json('Correo Actualizado')

            })
            .catch(error => {
                console.log("error", error);
                return response.status(404).json(error)
            })
    };

    /**
          * @method delete
          * @memberof CorreosController
          * @description Elimina un correo de la BD
          */
    delete = async ({ query, user }, response) => {

        const { correo_id } = query

        Correos.findOneAndDelete({ _id: correo_id })
            .then(async (email) => {
                await Bitacora.create({
                    accion: 'Delete',
                    usuario: user?._id,
                    objecto: email._id,
                    coleccion: 'correos',
                    descripcion: `${user?.nombre ?? ''} eliminó el correo ${email.nombre}`
                })
                return response.status(200).json({ message: "Correo eliminado" })
            })
            .catch((error) => {
                console.log("error", error);
                return response.status(400).json({ message: "Error al eliminar el correo" })
            });
    };

    /**
          * @method get
          * @memberof CorreosController
          * @description Obtiene informacion de un correo
          */
    get = async (request, response) => {
        let correo = await Correos.findOne({ _id: request.params.correo_id })
            .populate("proyectos_id")
            .select('-password')
            .lean()

        if (correo == null)
            return response.status(400).json({ message: 'No existe el correo.' })

        return response.status(200).json(correo)
    };


    /**
          * @method list
          * @memberof CorreosController
          * @description Obtiene un listado de correos registrados
          */
    list = async ({ query }, response) => {

        let body = query

        console.log('body',body)
        let pipeline = []

        if (body.search) {
            let buscar = (body.search == undefined) ? '.*' : body.search + '.*'
            pipeline.push({
                '$match': {
                    '$or': [
                        { 'nombre': new RegExp(buscar, "i") },
                    ]
                }
            })
        }

        if (body.proyectos_id) {
            pipeline.push({
                '$match': {
                    $expr: {
                        $or: [
                            { $gt: [{ $size: '$proyectos_id' }, 0] },
                            { $in: [new ObjectId(body.proyectos_id), "$proyectos_id"] }
                        ]
                    }
                }
            })
        }

        pipeline.push(
            {
                '$lookup': {
                    'from': "proyectos",
                    'localField': "proyectos_id",
                    'foreignField': "_id",
                    'as': "proyectos_id",
                }
            }
        )

        let correos = await Correos.aggregatePaginate(Correos.aggregate(pipeline), {
            page: (body.page == undefined) ? 1 : body.page,
            limit: (body.limit == undefined) ? 10 : body.limit,
            sort: { nombre: 1 },
        })

        return response.status(200).json(correos);
    }


    /**
          * @method testEmail
          * @memberof CorreosController
          * @description Realiza un testea si el correo esta correctamente configurado y envia un correo de prueba al usuario loegado
          */
    testEmail = async ({ body, user }, response) => {

        console.log(
            'body', body
        );

        const { smtp_host, port, password, params, from } = body
        // Configuración del transporte SMTP
        let transporter = nodemailer.createTransport({
            host: smtp_host, // SMTP host
            port: port, // puerto
            // secure: false, // true para 465, false para otros puertos
            auth: {
                user: body.user, // usuario del correo
                pass: password  // contraseña del correo
            },
            ...params
        });

        // Configuración del correo
        let mailOptions = {
            from, // dirección del remitente
            to: user.email, // lista de destinatarios
            subject: 'EMAIL TEST SUCCESS', // Asunto
            text: 'El envio ha sido todo un exito', // cuerpo del correo en texto plano
            html: 'El envio ha sido todo un exito'
        };

        // Envío del correo
        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.log('error',);
                return response.status(400).json({ ...error, message: error.message })
            }
            console.log('Message sent: %s', info.messageId);
            return response.status(200).json('¡La conexión es correcta!');
        });

        // console.log("query", query);
        // 

    }
}

module.exports = CorreosController