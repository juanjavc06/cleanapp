const mongoose = require('mongoose');
const Proyectos = require('../../models/proyectos');
const Prospectos = require('../../models/prospectos');
const Estatus = require('../../models/estatus');
const Bitacora = require('../../models/bitacora');

const { proyecto } = require('./RedesSocialesController');
const { File, StorageLocations } = require('../File');

const { ObjectId } = mongoose.Types
const mime = require('mime')

/**
 *
 *
 * @class ProyectosController
 *
 * Sirve para administrar proyectos
 */
module.exports = class ProyectosController {


    /**
     * @
     * @memberof ProyectosController
     *
     * @method add
     * @description Agrega un nuevo proyecto.
     *
     * @request Peticion enviada al servidor desde el front
     * @response Respuesta desde el servidor al front
     */
    add = async ({ body, user, files }, response) => {
        try {
            body.estatus = body.estatus ? JSON.parse(body.estatus) : []
        } catch (error) {
            console.log("ex", error);
        }

        let proyecto = new Proyectos(body);
        proyecto.save()
            .then(async proyecto => {


                if (files?.logo) {
                    proyecto.logo = await File.add(files.logo, {
                        path: StorageLocations.Proyectos.Logos,
                        uid: proyecto._id,
                    })
                    await proyecto.save()
                }
                console.log('body estatus', body.estatus)

                if (Array.isArray(body.estatus)) {
                    let estatus = await Estatus.insertMany(body.estatus.map(e => ({
                        _id: undefined,
                        id: undefined,
                        ...e,
                        proyecto_id: proyecto._id,
                        usuario_id: user._id
                    })))
                }

                await Bitacora.create({
                    accion: 'Create',
                    usuario: user?._id,
                    objecto: proyecto._id,
                    coleccion: 'proyectos',
                    descripcion: `${user?.nombre ?? ''} creo el proyecto ${proyecto.nombre}`
                })

                return response.status(200).json(proyecto)
            })
            .catch(error => {
                console.log("Error : ", error)
                response.status(400).json(error)
            }
            )
    };

    /**
     * @
     * @memberof ProyectosController
     *
     * @method update
     * @description Actualiza una proyecto.
     *
     * @request Peticion enviada al servidor desde el front
     * @response Respuesta desde el servidor al front
     */
    update = async ({ body, user, params, files }, response) => {
        try {
            body.estatus = JSON.parse(body.estatus)
        } catch (error) {
            console.log("e", error);
        }

        Proyectos.findOne({ _id: params.proyecto_id })
            .then(async proyecto => {

                if (body.nombre) proyecto.nombre = body.nombre;
                if (body.color) proyecto.color = body.color;
                if (body.producto_servicio) proyecto.producto_servicio = body.producto_servicio;
                if (body.descripcion_general) proyecto.descripcion_general = body.descripcion_general;

                if (body.prospectos_deseados) proyecto.prospectos_deseados = body.prospectos_deseados

                if (body.pagina_web) proyecto.pagina_web = body.pagina_web
                if (body.facebook) proyecto.facebook = body.facebook
                if (body.instagram) proyecto.instagram = body.instagram;
                if (body.horarios) proyecto.horarios = body.horarios;
                if (body.url_allowed) proyecto.url_allowed = body.url_allowed;
                if (body.telefono) proyecto.telefono = body.telefono
                if (body.channel_id) proyecto.channel_id = body.channel_id


                if (files?.logo) {
                    proyecto.logo = await File.add(files.logo, {
                        path: StorageLocations.Proyectos.Logos,
                        uid: proyecto._id,
                    })
                }

                proyecto.save()
                    .then(async proyecto => {
                        if (Array.isArray(body.estatus)) {
                            // console.log('body.estatus', body.estatus);
                            let estatus_ids = []
                            for (const estatus of body.estatus) {

                                let estatusDB// = await Estatus.findOne()

                                if (ObjectId.isValid(estatus.id))
                                    estatusDB = await Estatus.findOne({ _id: estatus.id })

                                if (estatusDB == null) {
                                    estatusDB = await Estatus.create({
                                        ...estatus,
                                        _id: undefined,
                                        id: undefined,
                                        proyecto_id: proyecto._id,
                                        usuario_id: user._id
                                    })
                                } else {
                                    await Estatus.updateOne({ _id: estatusDB._id }, { $set: { ...estatus, _id: undefined } })
                                }
                                estatus_ids.push(estatusDB._id)
                            }
                            //Eliminamos los estatus que no estén en la lista
                            let estatusesEliminar = await Estatus.find({
                                proyecto_id: proyecto?._id,
                                _id: { $nin: estatus_ids }
                            })
                            for (const estatusEliminar of estatusesEliminar) {
                                // buscamos el estatus del mismo tipo que este al principio
                                let estatusInicial = await Estatus.findOne({
                                    _id: { $in: estatus_ids },
                                    proyecto_id: proyecto?._id,
                                    tipo: estatusEliminar.tipo
                                }).sort({ orden: 1 })
                                console.log('estatusInicial', estatusInicial)
                                await Prospectos.updateMany({ estatus_id: estatusEliminar._id }, { $set: { estatus_id: estatusInicial._id } })
                                await Estatus.deleteOne({ _id: estatusEliminar._id })
                            }
                            //Todos los prospectos que estén en los estatus a  liminar, se pasan a inicial.
                        }

                        await Bitacora.create({
                            accion: 'Update',
                            usuario: user?._id,
                            objecto: proyecto._id,
                            coleccion: 'proyectos',
                            descripcion: `${user?.nombre ?? ''} actualizó el proyecto ${proyecto.nombre}`
                        })

                        return response.status(200).json({
                            success: true,
                            message: "Proyecto actualizado",
                        })
                    })
                    .catch(error => {
                        console.log("Error", error)
                        response.status(400).json(error)
                    })
            })
            .catch(error => {
                console.log('error', error)
                return response.status(400).json(error)
            })

    };

    /**
     * @
     * @memberof ProyectosController
     *
     * @method delete
     * @description Elimina un proyecto y sus estatus.
     *
     * @response Respuesta desde el servidor al front
     */
    delete = async ({ query, user }, response) => {
        console.log("DELETE", query);
        console.log(query.id);

        Proyectos.findOne({ _id: query.id })
            .then(async p => {


                let prospectos = await Prospectos.countDocuments({ proyecto_id: p._id })

                if (prospectos == 0) {
                    try {
                        await Estatus.deleteMany({ proyectos_id: p._id })
                    }
                    catch (e) {
                        console.log('e', e)
                    }
                    await Proyectos.deleteOne({ _id: query.id });

                    await Bitacora.create({
                        accion: 'Delete',
                        usuario: user?._id,
                        objecto: p._id,
                        coleccion: 'proyectos',
                        descripcion: `${user?.nombre ?? ''} eliminó el proyecto ${p.nombre}`
                    })

                    response.status(200).json(p)

                }
                else {
                    response.status(400).json("El proyecto tiene prospectos asignados. No se puede eliminar")
                }

            })
            .catch(error => {
                console.log(error)
                response.status(400).json(error)
            });
    };

    /**
     * @
     * @memberof ProyectosController
     *
     * @method get
     * @description Obtiene una proyecto
     *
     * @request Informacion de la solicitud
     * @response Respuesta desde el servidor al front
     */
    get = async ({ body, params, query, originalUrl }, response) => {
        // console.log(" GET P ", body)
        // console.log(" GET P ", )

        if (!ObjectId.isValid(params.proyecto_id))
            return response.status(400).json('No se ha enviado el id del proyecto.')

        ObjectId.isValid(params.proyecto_id)

        let pipeline = [
            {
                $match: {
                    _id: new ObjectId(params.proyecto_id)
                }
            },
            {
                $lookup: {
                    from: 'estatuses',
                    let: { proyecto_id: '$_id' },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $eq: ['$proyecto_id', '$$proyecto_id']
                                }
                            }
                        }, {
                            $sort: {
                                tipo: 1,
                                createAt: 1,
                                orden: 1
                            }
                        },
                        {
                            $addFields: {
                                id: "$_id"
                            }
                        }
                    ],
                    as: 'estatus'
                }
            }
        ]


        let [proyecto] = await Proyectos.aggregate(pipeline)


        if (query.logo || originalUrl.match(/image/))
            try {
                let file = proyecto.logo
                if (file == null) return response.status(400).json('No existe el logo del proyecto.');

                file = new File(file)


                if (!file.exists())
                    return response.status(400).json('No existe el archivo')

                console.log('mime.getType(file)', mime.getType(file.name));
                return response
                    .header("Content-Type", mime.getType(file.name))
                    .end(await file.get())

            } catch (error) {
                console.log('e', error);
                response.status(400).json(error)

            }

        if (!proyecto)
            return response.status(400).json('Proyecto NO Encontrado')

        return response.status(200).json(proyecto)
    }


    /**
     * @
     * @memberof ProyectosController
     *
     * @method get
     * @description Obtiene una proyecto
     *
     * @request Informacion de la solicitud
     * @response Respuesta desde el servidor al front
     */
    getAlone = async (request, response) => {
        return response.json(await Proyectos.findOne({ _id: request.query.proyecto_id }))
    }

    list = async ({ query, user }, response) => {
        let pipeline = []

        if (user?.rol_id?.tipo === 2 && !user.proyectos_all) {
            pipeline.push({
                $match: {
                    _id: { $in: user.proyectos_permisos.map(pp => new ObjectId(pp)) }
                }
            })
        }


        if (query.search) {
            // let buscar = (query.search == undefined) ? '.*' : query.search + '.*'
            let buscar = query.search // == undefined) ? '.*' : query.search + '.*'
            pipeline.push({
                '$match': {
                    '$or': [
                        { 'nombre': new RegExp(buscar, "i") },
                        { 'descripcion': new RegExp(buscar, "i") },
                    ]
                }
            })
        }
        pipeline.push(
            {
                '$lookup': {
                  'from': 'redes_sociales', 
                  'localField': '_id', 
                  'foreignField': 'proyecto_id', 
                  'as': 'red_social'
                }
              }, {
                '$addFields': {
                  'red_social': {
                    '$arrayElemAt': [
                      '$red_social', 0
                    ]
                  }
                }
              },
              {
                '$addFields': {
                  'red_social': '$red_social.id'
                }
              },
        )
        return response.status(200).json(await Proyectos.aggregatePaginate(Proyectos.aggregate(pipeline), {
            page: (query.page == undefined) ? 1 : query.page,
            limit: (query.limit == undefined) ? 10 : query.limit,

        }));
    };

    getColores = async (request, response) => {

        let body = request.query

        let pipeline = [
            {
                $match: {
                    _id: new ObjectId(body.proyecto_id)
                }
            }
        ]

        let proyecto = await Proyectos.aggregate(pipeline)

        if (proyecto && proyecto.length > 0)
            return response.status(200).json({
                success: true,
                message: 'Proyecto Encontrado',
                data: { color: proyecto[0].color, url: proyecto[0].logo }
            })
        else
            return response.status(400).json({
                success: false,
                message: 'Proyecto NO Encontrado',
            })

    };


    users = async (request, response) => {

        let queryAggregate = [
            {
                $match: {
                    proyectos_id: mongoose.Types.ObjectId(request.body.id),
                    usuarios_id: { $ne: mongoose.Types.ObjectId(request.user._id) }
                }
            },
            {
                $lookup: {
                    from: 'usuarios',
                    localField: 'usuarios_id',
                    foreignField: '_id',
                    as: 'usuarios_id'
                }
            }, {
                $unwind: '$usuarios_id'
            }, {
                $lookup: {
                    from: 'roles',
                    localField: 'usuarios_id.rol_id',
                    foreignField: '_id',
                    as: 'usuarios_id.rol_id'
                }
            }, {
                $unwind: '$usuarios_id.rol_id'
            }, {
                $project: {
                    '_id': '$usuarios_id._id',
                    'nombre': '$usuarios_id.nombre',
                    'email': '$usuarios_id.email',
                    'rol_id.nombre': '$usuarios_id.rol_id.nombre',
                    'rol_id._id': '$usuarios_id.rol_id._id',
                }
            }
        ];
        return response.status(200).json({
            success: true,
            message: 'Lista de asesores',
            //data: await UsuariosProyectos.aggregate(queryAggregate)
        });
    };

}