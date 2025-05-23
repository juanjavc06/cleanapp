const Prospectos = require('../../models/prospectos');
const Estatus = require('../../models/estatus');
const Usuarios = require('../../models/usuarios');
const moment = require('moment');
const { ObjectId } = require('mongoose').Types;

module.exports = function ProspectosController(io, socket) {

    let getProspectos = async ({ skip, limit, search, estatus, proyecto_id }) => {

        if (skip > 1000) throw 'Error, limite de registros excedido'

        let pipeline = [
            {
                $addFields: {
                    id: "$_id",
                    content: "$_id",
                }
            }
        ]

        if (search) {
            search = (search == undefined) ? '.*' : search + '.*'
            pipeline.push({
                '$match': {
                    '$or': [
                        'nombre',
                        'email',
                        'telefono',
                    ].map(key => ({ [key]: new RegExp(search, "igm") }))
                }
            })
        }

        if (estatus)
            pipeline.push({
                $match: {
                    estatus_id: (Array.isArray(estatus_id)) ? { $in: estatus_id.map(estatus => new ObjectId(estatus)) } : new ObjectId(estatus_id)
                }
            })

        if (proyecto_id)
            pipeline.push({
                $match: {
                    'proyecto_id': new ObjectId(proyecto_id)
                }
            })

        let total = await Prospectos.aggregate(...pipeline, { $count: "total" })

        total = total[0]?.total || 0

        pipeline.push(
            {
                $sort: { probabilidad: -1, nombre: 1 }
            },

        )

        pipeline.push(
            {
                $skip: skip
            },
            {
                $limit: limit
            }
        )

        return {
            total,
            skip,
            limit,
            search,
            estatus,
            data: await Prospectos.aggregate(pipeline)
        }

    }

    let getProspectosBoard = async ({ page, limit, search, estatus, proyecto_id, asesor_id, fuente, fechas, usuario_id }) => {

        console.log("estatus", estatus, usuario_id, proyecto_id)
        const user = await Usuarios.findOne({ _id: usuario_id }).populate('rol_id')

        let skip = (page - 1) * limit

        let filters = []

        let pipeline = [
            {
                $addFields: {
                    id: "$_id",
                    content: "$_id",
                }
            },

        ]



        filters.push({
            '$lookup': {
                'from': 'proyectos',
                'localField': 'proyecto_id',
                'foreignField': '_id',
                'as': 'proyecto'
            }
        },
            {
                '$addFields': {
                    'proyecto': {
                        '$arrayElemAt': [
                            '$proyecto', 0
                        ]
                    }
                }
            })

        if (user?.rol_id?.tipo === 2) {
            filters.push({
                $match: {
                    'asignado_a': new ObjectId(user?._id)
                }
            })
        }

        if (search) {
            search = (search == undefined) ? '.*' : search + '.*'
            filters.push({
                '$match': {
                    '$or': [
                        'nombre',
                        'email',
                        'telefono',
                    ].map(key => ({ [key]: new RegExp(search, "igm") }))
                }
            })
        }

        if (estatus)
            filters.push({
                $match: {
                    estatus_id: (Array.isArray(estatus)) ? { $in: estatus.map(status => new ObjectId(status)) } : new ObjectId(estatus)
                }
            })

        if (asesor_id) {
            filters.push({
                $match: {
                    'asignado_a': (Array.isArray(asesor_id)) ? { $in: asesor_id.map(asesor => new ObjectId(asesor)) } : new ObjectId(asesor_id)
                }
            })
        }


        if (proyecto_id)
            pipeline.push({
                $match: {
                    'proyecto_id': new ObjectId(proyecto_id)
                }
            })

        if (fuente) {
            filters.push({
                $match: {
                    'fuente': parseInt(fuente)
                }
            })
        }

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
                                as: "asesores"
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
                                nombre: 1
                            }
                        },
                        {
                            '$lookup': {
                                'from': 'citas',
                                'let': {
                                    'id': '$_id'
                                },
                                'pipeline': [
                                    {
                                        '$match': {
                                            '$expr': {
                                                '$eq': [
                                                    '$prospecto_id', '$$id'
                                                ]
                                            }
                                        }
                                    }, {
                                        '$count': 'total'
                                    }
                                ],
                                'as': 'citas'
                            }
                        },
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


        let data = await Estatus.aggregate(pipeline);

        let max = 0;

        for (let index = 0; index < data.length; index++) {
            const element = data[index];
            if (element.total > max)
                max = element.total

        }
        total = parseInt(max);
        let pages = Math.ceil(total / limit)



        return {
            page,
            limit,
            pages,
            search,
            estatus,
            data: await Estatus.aggregate(pipeline)
        }

    }

    socket.on('/admin/prospectos', async (pagination) => {
        if (!socket.rooms.has('prospectos'))
            socket.join('prospectos')

        socket.emit('/admin/prospectos', await getProspectos(pagination))
    })

    socket.on('/admin/prospectos/board', async (pagination) => {
        if (!socket.rooms.has('prospectos'))
            socket.join('prospectos')

        console.log("nueva conexion a prospectos board")

        socket.emit('/admin/prospectos/board', await getProspectosBoard(pagination))
    })

    socket.on('/admin/prospectos/prioridad', async ({ prospecto_id, estatus }) => {

        let prospecto = await Prospectos.findOne({ _id: prospecto_id })
        if (prospecto == null) socket.emit("/admin/prospectos/error", "No existe el prospecto")

        // Cambiar al nuevo estatus
        prospecto.estatus_id = estatus

        prospecto.save()
            .then(async e => socket.to('prospectos').emit('/admin/prospectos/prioridad', await Prospectos.findOne({ _id: prospecto_id })))
            .catch(e => socket.emit("/admin/prospectos/error", "Hubo un error al actualizar la prioridad"))

    })

    socket.on('/admin/prospectos/delete', async (ticket_id) => {
        let ticket = await Prospectos.findOne({ _id: ticket_id })
        if (ticket == null) socket.emit("/admin/prospectos/error", "No existe el ticket")

        ticket.eliminar()
            .then(async e => socket.to('prospectos').emit('/admin/prospectos/delete', ticket_id))
            .catch(e => socket.emit("/admin/prospectos/error", "Hubo un error al eliminar el ticket"))
    })

    socket.on('/admin/prospectos/off', async () => {
        socket.leave('prospectos')
    })

}
