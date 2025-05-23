const Proyectos = require('../../models/proyectos');
const Prospectos = require('../../models/prospectos');
const Usuarios = require('../../models/usuarios');
const mongoose = require('mongoose');
const ObjectId = mongoose.Types.ObjectId;

const moment = require('moment')


/**
 * @class DashboardController.js
 * @description Para el control de inicio
 */
class DashboardController {


    /**
     * @static
     * @param {*} { query, user }
     * @param {*} response
     * @memberof DashboardController
     * 
     * @description Obtenemos los prospectos actuales
     */
    static getProspectoActuales = async ({ query, user }, response) => {


        let pipeline = []

        console.log(query)

        //filtramos por proyecto
        if (query.proyecto_id) {
            pipeline.push(
                {
                    '$match': {
                        '_id': new ObjectId(query.proyecto_id)
                    }
                }
            )
        }

        // Si no eres dueño y solo tienes acceso a unos proyectos, veras los datos que solo esten vinculados a esos 
        if (user?.rol_id?.tipo === 2 && !user.proyectos_all) {
            pipeline.push(
                {
                    $match: {
                        _id: { $in: user.proyectos_permisos.map(e => new ObjectId(e)) }
                    }
                }
            )
        }



        pipeline.push(
            {
                '$lookup': {
                    'from': 'prospectos',
                    'localField': '_id',
                    'foreignField': 'proyectos_id',
                    'as': 'prospectos'
                }
            }, {
            '$unwind': {
                'path': '$prospectos',
                'preserveNullAndEmptyArrays': true
            }
        }
        )

        //filtramos por fechas
        if (query.start && query.end) {
            let start = new Date(query.start.replaceAll('"', ''))
            let end = new Date(query.end.replaceAll('"', ''))
            pipeline.push(
                {
                    $match: {
                        'prospectos.createdAt': { $gte: start, $lte: end }
                    }
                }
            )
        }


        //si es vendedor filtramos los prospectos asignadosd a el
        if (user?.rol_id?.tipo === 2) {
            pipeline.push(
                {
                    $match: {
                        'prospectos.asignado_por': new ObjectId(user._id)
                    }
                }
            )
        }

        if (query.proyecto_id) {

            pipeline.push({
                '$group': {
                    '_id': '$prospectos.estatus_id',
                    'total': {
                        '$sum': 1
                    }
                }
            }, {
                '$lookup': {
                    'from': 'estatuses',
                    'localField': '_id',
                    'foreignField': '_id',
                    'as': 'estatus'
                }
            }, {
                $unwind: {
                    path: "$estatus"
                }
            }, {
                '$addFields': {
                    'estatus.total': '$total'
                }
            }, {
                '$replaceRoot': {
                    'newRoot': '$estatus'
                }
            })

        } else {

            pipeline.push(
                {
                    $group: {
                        _id: "$_id",
                        nombre: { $first: "$nombre" },
                        color: { $first: "$color" },
                        total: {
                            $sum: 1
                        }

                    }
                },
            )

        }

        Proyectos.aggregate(pipeline)
            .then(data => {
                return response.status(200).json(data)
            })
            .catch(error => {
                console.log('error', error)
                response.status(400).json(error)
            })


    }


    /**
    * @static
    * @param {*} { query, user }
    * @param {*} response
    * @memberof DashboardController
    * 
    * @description Obtenemos los prospectos actuales
    */
    static getVentasPorProyecto = async ({ query, user }, response) => {



        let pipeline = [];


        // Si es admin ve todo       
        // Si es empresa ---
        // Si es gerente solo puede ver sus proyectos asignados
        // Si es vendedor solo puede ver sus prospectos asignados


        if (query.start && query.end) {
            let start = new Date(query.start.replaceAll('"', ''))
            let end = new Date(query.end.replaceAll('"', ''))
            pipeline.push(
                {
                    '$match': {
                        'prospectos.createdAt': { $gte: start, $lte: end }
                    }
                }
            )
        }

        // Si no eres dueño y solo tienes acceso a unos proyectos, veras los datos que solo esten vinculados a esos 
        if (user?.rol_id?.tipo === 2 && !user.proyectos_all) {
            pipeline.push(
                {
                    $match: {
                        _id: { $in: user.proyectos_permisos.map(e => new ObjectId(e)) }
                    }
                }
            )
        }

        pipeline.push(
            {
                $lookup: {
                    from: 'estatuses',
                    foreignField: 'proyecto_id',
                    localField: "_id",
                    as: "estatus"
                }
            }, {
            $unwind: {
                path: "$estatus"
            }
        }, {
            $match: {
                'estatus.tipo': 3
            }
        },)

        // Si no eres dueño, solo veras los datos de los prospectos que tengas asignados
        if (user?.rol_id?.tipo === 2) {
            pipeline.push(
                {
                    $lookup: {
                        from: 'prospectos',
                        let: { estatus_id: "$estatus._id", proyecto_id: "$_id", asignado_a: new ObjectId(user?._id) },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ["$estatus", "$$estatus_id"] },
                                            { $eq: ["$proyectos_id", "$$proyecto_id"] },
                                            { $eq: ["$asignado_a", "$$asignado_a"] }
                                        ]
                                    }
                                }
                            }
                        ],
                        as: "prospectos"
                    }
                }
            )
        } else {
            pipeline.push({
                $lookup: {
                    from: 'prospectos',
                    let: { estatus_id: "$estatus._id", proyecto_id: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$estatus", "$$estatus_id"] },
                                        { $eq: ["$proyectos_id", "$$proyecto_id"] },
                                    ]
                                }
                            }
                        }
                    ],
                    as: "prospectos"
                }
            })
        }

        pipeline.push({
            $addFields: {
                total: { $size: "$prospectos" }
            }
        }, {
            $project: {
                color: 1,
                nombre: 1,
                total: 1
            }
        }, {
            $match: {
                total: { $gt: 0 }
            }
        })

        Proyectos.aggregate(pipeline)
            .then(data => response.status(200).json(
                data
            ))
            .catch(error => response.status(400).json(
                error
            ))
    }


    /**
     * @memberof DashboardController
     * 
     * @description Obtenemos la cantidad de prspectos agrupados por fuentes, grafica de pastel
     */
    static getFuentedeProspectos = async ({ user, query }, response) => {


        console.log('quuuery', query)
        let pipeline = []

        //Filtrado por proyecto
        if (query.proyecto_id) {
            pipeline.push({
                '$match': {
                    'proyecto_id': new ObjectId(query.proyecto_id)
                }
            })
        }



        // Si no eres dueño y solo tienes acceso a unos proyectos, veras los datos que solo esten vinculados a esos 
        if (user?.rol_id?.tipo === 2 && !user.proyectos_all) {
            pipeline.push(
                {
                    $match: {
                        proyecto_id: { $in: user.proyectos_permisos.map(e => new ObjectId(e)) }
                    }
                }
            )
        }

        // Si no eres dueño, solo veras los datos de los prospectos que tengas asignados
        if (user?.rol_id?.tipo === 2) {
            pipeline.push(
                {
                    $match: {
                        asignado_a: new ObjectId(user._id)
                    }
                }
            )
        }


        //filtro por periodo
        if(Array.isArray(query.fechas) && query.fechas?.length == 2 ){

            let fechaIncial = moment(query.fechas[0])
            let fechaFinal = moment(query.fechas[1])

            //rango de dias seleccionado
            pipeline.push({
                $match:{
                    fecha:{
                        $gte: fechaIncial.toDate(),
                        $lte: fechaFinal.toDate()
                    }
                }
            })
        }

        //agrupar por fuente
        pipeline.push({
            '$group': {
                '_id': '$fuente',
                'total': {
                    '$sum': 1
                }
            }
        }, {
            '$sort': {
                'total': 1
            }
        })


        Prospectos.aggregate(pipeline)
            .then(data => {
                console.log("data", data);
                return response.status(200).json(data)
            })
            .catch(error => {
                console.log('error', error)
                response.status(400).json(error)
            })
    }


    /**
     * @memberof DashboardController
     * 
     * @description Obtenemos la cantidad de prospectos por plazo para la grafica de barras
     */
    static getProspectosPlazo = async ({ user, query }, response) => {

        let pipeline = []

        //Filtra por proyecto
        if (query.proyecto_id) {
            pipeline.push(
                {
                    '$match': {
                        'proyecto_id': new ObjectId(query.proyecto_id)
                    }
                }
            )
        }

        // Si no eres dueño y solo tienes acceso a unos proyectos, veras los datos que solo esten vinculados a esos 
        if (user?.rol_id?.tipo === 2 && !user.proyectos_all) {
            pipeline.push(
                {
                    $match: {
                        proyecto_id: { $in: user.proyectos_permisos.map(e => new ObjectId(e)) }
                    }
                }
            )
        }

        // Si no eres dueño, solo veras los datos de los prospectos que tengas asignados
        if (user?.rol_id?.tipo === 2) {
            pipeline.push(
                {
                    $match: {
                        asignado_a: new ObjectId(user._id)
                    }
                }
            )
        }

        let ano = moment().year();



        pipeline.push(
            {
                '$match': {
                    '$expr': {
                        '$eq': [ { '$year': '$fecha' }, ano ]
                    }
                }
            }, {
                '$group': {
                    '_id': {
                        'proyecto': '$proyecto_id', 
                        'mes': {
                            '$month': '$fecha'
                        }
                    }, 
                    'total': {
                        '$sum': 1
                    }
                }
            }, {
                '$lookup': {
                    'from': 'proyectos', 
                    'localField': '_id.proyecto', 
                    'foreignField': '_id', 
                    'as': 'proyecto'
                }
            }, {
                '$addFields': {
                    'data_chart': {
                        'mes': '$_id.mes', 
                        'cantidad': '$total'
                    }, 
                    'proyecto': {
                        '$first': '$proyecto'
                    }
                }
            }, {
                '$project': {
                    'data_chart': 1, 
                    'nombre': '$proyecto.nombre', 
                    'color': '$proyecto.color'
                }
            },{
                $sort:{
                    "data_chart.mes": 1,
                    "data_chart.cantidad": -1,
                }
            }
        )

        Prospectos.aggregate(pipeline)
            .then(data => response.status(200).json(data))
            .catch(error => response.status(400).json(error))
    }

     /**
     * @memberof DashboardController
     * 
     * @description Obtenemos la cantidad de prospectos de cada vendedor, para la grafica de barras
     */
    static getProspectosVendedores = async ({ user, query }, response) => {
        console.log("getProspectosVendedores", query);

        let pipeline = [
            {
                $match: {
                    asignado_a: {$ne: null},
                    'asignado_a.0': { $exists: true } 
                }
            }
        ]

        //Filtra por proyecto
        if (query.proyecto_id) {
            pipeline.push(
                {
                    '$match': {
                        'proyecto_id': new ObjectId(query.proyecto_id)
                    }
                }
            )
        }

        // Si no eres dueño y solo tienes acceso a unos proyectos, veras los datos que solo esten vinculados a esos 
        if (user?.rol_id?.tipo === 2 && !user.proyectos_all) {
            pipeline.push(
                {
                    $match: {
                        proyecto_id: { $in: user.proyectos_permisos.map(e => new ObjectId(e)) }
                    }
                }
            )
        }

         //filtro por periodo
        if(Array.isArray(query.fechas) && query.fechas?.length == 2 ){

            let fechaIncial = moment(query.fechas[0])
            let fechaFinal = moment(query.fechas[1])

            //rango de dias seleccionado
            pipeline.push({
                $match:{
                    fecha:{
                        $gte: fechaIncial.toDate(),
                        $lte: fechaFinal.toDate()
                    }
                }
            })
        }



        pipeline.push(
            {
                $unwind:{
                    path: "$asignado_a",
                    preserveNullAndEmptyArrays: false
                }
            },{
                '$group': {
                    '_id': {
                        'proyecto': '$proyecto_id', 
                        'usuario': '$asignado_a', 
                    }, 
                    'total': {
                        '$sum': 1
                    }
                }
            }, {
                '$lookup': {
                    'from': 'proyectos', 
                    'localField': '_id.proyecto', 
                    'foreignField': '_id', 
                    'as': 'proyecto'
                }
            },{
                '$lookup': {
                    'from': 'usuarios', 
                    'localField': '_id.usuario', 
                    'foreignField': '_id', 
                    'as': 'usuario'
                }
            }, {
                '$addFields': {
                    'data_chart': {
                        'usuario_id': '$_id.usuario', 
                        'cantidad': '$total'
                    }, 
                    'proyecto': {
                        '$first': '$proyecto'
                    },
                    'usuario': {
                        '$first': '$usuario'
                    }
                }
            }, {
                '$project': {
                    'data_chart': 1, 
                    'nombre': '$proyecto.nombre', 
                    'color': '$proyecto.color'
                }
            },{
                $sort:{
                    "data_chart.mes": 1,
                    "data_chart.cantidad": -1,
                }
            }
        )

        let props = await Prospectos.aggregate(pipeline)
        const usuarios_ids = props.map(item => item.data_chart.usuario_id.toString());
        const uniqueUsuarioIds = [...new Set(usuarios_ids)];

        let usuarios = await Usuarios.find({_id: { $in: uniqueUsuarioIds }}).sort({ nombre: 1 });

        return response.status(200).json({prospectos: props.length > 0 ? props : [], usuarios: usuarios.length > 0 ? usuarios : []})
            
    }

}
module.exports = DashboardController;
