const Automatizaciones = require('../../models/automatizaciones');
const { acciones, eventos } = require('../Automatizaciones');

/**
 *
 *
 * @class AutomatizacionesController
 *
 * Sirve para agregar una automatizacion
 */
class AutomatizacionesController {


    /**
     * @static
     * @memberof AutomatizacionesController
     *
     * @method add
     * @description Agregar una automatizacion.
     *
     * @request Peticion enviada al servidor desde el front
     * @response Respuesta desde el servidor al front
     */
    static add = async ({ body, user }, response) => {
        console.log("body create", body);
        Automatizaciones.create(body)
            .then(automatizacion => response.status(201).json(automatizacion))
            .catch(error => {
                console.log(error)
                response.status(400).json(error)
            })
    };

    /**
     * @static
     * @memberof AutomatizacionesController
     *
     * @method update
     * @description Actualiza una automatizacion.
     *
     * @request Peticion enviada al servidor desde el front
     * @response Respuesta desde el servidor al front
     */
    static update = async (request, response) => {
        const { body, params } = request

        Automatizaciones.findOne({ _id: params._id })
            .then(automatizacion => {

            
                if (body.nombre) automatizacion.nombre = body.nombre
                if (body.descripcion) automatizacion.descripcion = body.descripcion
                if (body.proyectos_id) automatizacion.proyectos_id = body.proyectos_id

                if (body.red_social_id) automatizacion.red_social_id = body.red_social_id
                if (typeof body.activo === 'boolean') automatizacion.activo = body.activo

                if (body.eventos) automatizacion.eventos = body.eventos
                if (body.acciones) automatizacion.acciones = body.acciones

                automatizacion.save()
                    .then(automatizacion => {
                        response.status(200).json(automatizacion)
                    })
                    .catch(error => {
                        response.status(400).json(error)
                    })
            })
            .catch(error => {
                console.log('error', error);
                response.status(400).json(error)
            })
    }

    /**
     * @static
     * @memberof AutomatizacionesController
     *
     * @method delete
     * @description Elimina una automatizacion segun el id.
     *
     * @response Respuesta desde el servidor al front
     */
    static delete = async ({ query }, response) => {
        console.log("query delete", query);
        Automatizaciones.findOneAndDelete({ _id: query._id })
            .then(automatizacion => {
                response.status(200).json('Automatizacion Eliminada')
            })
            .catch(error => {
                console.log('error', error);
                response.status(400).json('Error al eliminar la automatizacion')
            })
    };

    /**
     * @static
     * @memberof AutomatizacionesController
     *
     * @method get
     * @description Obtiene una automatizacion
     *
     * @response Respuesta desde el servidor al front
     */
    static get = async ({ query }, response) => {
        Automatizaciones.findOne({ _id: query._id })
            .populate('proyectos_id')
            .populate('acciones.email_template_id')
            .populate('acciones.email_id')
            .then(automatizacion => {
                response.status(200).json(automatizacion)
            })
            .catch(error => {
                console.log('e',error);
                response.status(400).json(error)
            })

    };

    /**
     * @static
     * @memberof AutomatizacionesController
     *
     * @param search
     * @description para buscar en las automatizacion.
     *
     * Se busca por nombre de automatizacion o usuario a notificar
     * */
    static list = async ({ query, user }, response) => {
        console.log("query", query);

        let pipeline = []

        if (query.search) {
            let buscar = (query.search == undefined) ? '.*' : query.search + '.*'
            pipeline.push({ $match: { $or: [{ nombre: { $regex: buscar, $options: 'i' } }] } })
        }

        if (query.proyectos_id) {
            pipeline.push({
                '$match': {
                    'proyectos_id': new ObjectId(body.proyectos_id)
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
            },
            {
                '$lookup': {
                    'from': "redes_sociales",
                    'localField': "red_social_id",
                    'foreignField': "_id",
                    'as': "red_social_id",
                }
            },
            {
                '$addFields': {
                    
                    'red_social_id': {
                        '$arrayElemAt': [
                            '$red_social_id', 0
                        ]
                    }
                }
            }
        )

        let automatizaciones = await Automatizaciones.aggregatePaginate(Automatizaciones.aggregate(pipeline), {
            page: (query.page == undefined) ? 1 : query.page,
            limit: (query.limit == undefined) ? 10 : query.limit,
        })

        return response.status(200).json(automatizaciones);
    };

    static acciones = async ({ query, user }, response) => response.send(acciones)

    static eventos = async ({ query, user }, response) => response.send(eventos)
}

module.exports = AutomatizacionesController;

