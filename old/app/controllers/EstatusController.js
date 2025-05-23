const Estatus = require('../../models/estatus');
const Prospectos = require('../../models/prospectos');

const mongoose = require('mongoose')
const moment = require('moment');

const ObjectId = mongoose.Types.ObjectId;

/**
 *
 *
 * @class EstatusController
 * @description Contiene todo el CRUD del modelo de Estatus
 *
 */
class EstatusController {

    /**
     * @static
     * @memberof ProspectosController
     *
     * @param page Pagina actual
     * @param limit Limite de elementos
     * 
     * @param [proyecto_id] ObjectId El proyecto seleccionado
     * @param [estatus_id]  ObjectId Filtro de estatus
     * @param [asesor_id ] Filtro de asesor (arreglop)
     * @param fuente Filtro de fuente
     * @param fechas [inicio, fin] Para establecer el limite de la creación de un prospecto.
     * @param asesor_id OBjectId
     * @param fuente String
     * @description permite buscar y generar la paginacion de planes.
     *
     * @function projectsList
     * @description Obtenemos el paginado de prospectos agrupados por estatus.
     * */
    list = async ({ query, user }, response) => {
        let {
            proyecto_id,
            filters
        } = query
        let pipeline = []


        if (user?.rol_id?.tipo === 2 && !user.proyectos_all) {
            pipeline.push({
                $match: {
                    proyecto_id: { $in: user.proyectos_permisos.map(pp => new ObjectId(pp)) }
                }
            })
        }


        let filtro_usuario = []


       
        if (user?.rol_id?.tipo === 2 && !user.proyectos_all)
            filtro_usuario.push({
                $match: {
                    asignado_a: new ObjectId(user._id)
                }
            })

        if (proyecto_id)
            pipeline.push(
                {
                    '$match': {
                        'proyecto_id': new ObjectId(proyecto_id)
                    }
                },

            )
        else
            pipeline.push(
                {
                    '$group': {
                        '_id': '$nombre',
                        'ids': {
                            '$push': '$_id'
                        },
                        'estatus': {
                            '$first': '$$ROOT'
                        }
                    }
                },
                {
                    '$addFields': {
                        'estatus._id': '$ids'
                    }
                },
                {
                    '$replaceRoot': {
                        'newRoot': '$estatus'
                    }
                },
            )

        pipeline.push(
            {
                $lookup: {
                    from: 'prospectos',
                    let: {
                        estatus_id: "$_id"
                    },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and:
                                        proyecto_id ?
                                            [{ $eq: ["$estatus_id", "$$estatus_id"] },] :
                                            [{ $in: ["$estatus_id", "$$estatus_id"] }]
                                }
                            }
                        },
                        ...filtro_usuario,
                        ...await Prospectos.getProspectosPipeline(filters)
                    ],
                    as: "prospectos"
                }
            },
            {
                $addFields: {
                    prospectos: { $size: "$prospectos" }
                }
            }
        )

        const [first] = await Estatus.aggregate([
            ...pipeline, {
                $group: {
                    _id: null,
                    total: { $sum: "$prospectos" }
                }
            }
        ])

        Estatus.aggregate([
            ...pipeline,
            {
                $sort: {
                    orden: 1,
                    tipo: 1,
                    createdAt: -1
                }
            }
        ])
            .then(async data => response.status(200).send({
                data,
                total: first?.total ?? 0
            }))
            .catch(error => {
                return response.status(400).send(error)
            })


    }

    /**
         *
         *
         * @static
         * @memberof EstatusController
         */
    estatusListProyecto = async ({ query, user, projects }, response) => {


        let {
            proyecto_id,
            estatus_id,
            asesor_id,
            fuente,
            search,
            fechas,
            probabilidad,
        } = query


        let pipeline = [];


        if (proyecto_id)
            pipeline.push(
                {
                    '$match': {
                        'proyecto_id': new ObjectId(proyecto_id)
                    }
                }
            )


        let filters = []
        let page = parseInt(query.page || 1)
        let limit = parseInt(query.limit || 50)
        let skip = (page - 1) * limit
        let pages = 0;
        let total = 0;



        filters.push({
            '$lookup': {
                'from': 'proyectos',
                'localField': 'proyecto_id',
                'foreignField': '_id',
                'as': 'proyecto'
            }
        }, {
            '$addFields': {
                'proyecto': {
                    '$arrayElemAt': [
                        '$proyecto', 0
                    ]
                }
            }
        })



        if (search) {
            let buscar = (search == undefined) ? '.*' : search + '.*'
            filters.push({
                '$match': {
                    '$or': [
                        { 'nombre': new RegExp(buscar, "i") },
                        { 'telefono': new RegExp(buscar, "i") },
                        { 'email': new RegExp(buscar, "i") },

                    ]
                }
            })
        }

        //Filtramos por estatus, no usado porque se ocupan cargar todos
        if (estatus_id) {
            if (Array.isArray(estatus_id)) {
                filters.push({
                    '$match': {
                        'estatus_id': { '$in': estatus_id.map(_id => ObjectId(_id)) }
                    }
                })
            } else {
                filters.push({
                    '$match': {
                        'estatus_id': ObjectId(estatus_id)
                    }
                })
            }
        }


        //Filtramos por asesor
        if (asesor_id && Array.isArray(asesor_id)) {
            filters.push({
                '$match': {
                    //Filtramos por asesor
                    'asignado_a': { '$in': asesor_id.map(_id => ObjectId(_id)) }
                }
            })
        }
        //Filtramos por FUENTE
        if (fuente) {
            filters.push({
                '$match': {
                    'fuente': parseInt(fuente)
                }
            })
        }
        //Filtramos por fecha
        if (fechas && Array.isArray(fechas) && fechas.length > 1) {
            filters.push({
                '$match': {
                    'createdAt': {
                        '$gte': moment(fechas[0].replace(/'|"/ig, '')).toDate(),
                        '$lte': moment(fechas[1].replace(/'|"/ig, '')).toDate(),
                    }
                }
            })
        }

        //Este lookup es para el contador. Agregamos los mismos filtros anteriores.
        pipeline.push(
            {
                '$lookup': {
                    'from': 'prospectos',
                    'let': {
                        'id': '$_id',
                    },
                    'pipeline': [
                        {
                            '$match': {
                                '$expr': {
                                    '$eq': [
                                        '$estatus_id', '$$id'
                                    ]
                                }
                            },
                        },
                        ...filters,
                        {
                            $lookup: {
                                from: 'usuarios',
                                localField: "asignado_a",
                                foreignField: "_id",
                                as: "asesor"
                            }
                        }, {
                            $unwind: {
                                path: "$asesor",
                                preserveNullAndEmptyArrays: true
                            }
                        },
                        {
                            '$skip': skip
                        }, {
                            '$limit': limit
                        },
                        {
                            '$sort': {
                                probabilidad: -1,
                            }
                        }
                    ],
                    'as': 'prospectos'
                }
            }
        )

        pipeline.push({
            '$addFields': {
                'total': {
                    '$size': '$prospectos'
                }
            }
        })

        pipeline.push(
            {
                '$sort': {
                    'tipo': 1
                }
            }
        )


        let data = await Estatus.aggregate(pipeline);

        let max = 0;

        for (let index = 0; index < data.length; index++) {
            const element = data[index];
            if (element.total > max)
                max = element.total

        }
        total = parseInt(max);
        pages = Math.ceil(total / limit)


        response.status(200).json({
            data: {
                page,
                limit,
                pages,
                total,
                data: await Estatus.aggregate(pipeline)

            }
        })

    }
}






module.exports = EstatusController;

