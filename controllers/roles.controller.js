const mongoose = require('mongoose')


const Roles = require('../models/roles.model');
const Usuarios = require('../models/users.model');
// const Usuarios = require('../../models/usuarios');
const { modulosPermisos, Permisos, hasPermissionBoolean } = require('../config/permissions');

const { ObjectId } = mongoose.Types;

exports.save = async (req, res) => {
    const { body } = req
    const rol = await Roles.findOne({ _id: body.rol_id })

    if (rol != null) {
        if (!hasPermissionBoolean(req, res, Permisos.roles.edit)) return
        if (body.nombre) rol.nombre = body.nombre;
        if (body.descripcion) rol.descripcion = body.descripcion;
        if (body.permisos && rol.editable === true) rol.permisos = body.permisos;
        rol.save()
            .then((rol) => res.status(200).json(rol))
            .catch(error => res.status(400).json({ message: "Error al guardar", error }))
    } else {
        if (!hasPermissionBoolean(req, res, Permisos.roles.create)) return
        Roles.create(req.body)
            .then((rol) => res.status(200).json(rol))
            .catch(error => res.status(400).json({ message: "Error al guardar", error }))
    }
}


exports.delete = async ({ params }, response) => {
    const { rol_id } = params

    let usuarios = await Usuarios.countDocuments({ rol_id })

    if (usuarios > 0) {
        return response.status(403).json({
            success: false,
            message: 'El rol tiene usuarios asignados'
        })
    }
    Roles.findOneAndDelete({ _id: rol_id })
        .then(async () => {
            return response.status(200).json({
                success: true,
                message: 'Eliminado correctamente'
            })
        })
        .catch((error) => {
            return response.status(400).json({
                success: false,
                error,
                message: 'No se pudo eliminar.'
            })
        });
}

exports.deleteMultiple = async ({ body }, response) => {
    const { roles_ids } = body
    if (!Array.isArray(roles_ids)) return response.status(400).json('No viene el formato correcto')
    let roles = await Roles.aggregate([
        {
            $match: {
                editable: true,
                _id: {
                    $in: roles_ids.map(id => new ObjectId(id))
                },

            }
        },
        {
            $lookup: {
                from: 'usuarios',
                localField: '_id',
                foreignField: 'rol_id',
                as: 'usuarios',
            }
        },
        {
            $addFields: {
                usuarios: { $size: "$usuarios" },
            },
        },
        {
            $match: {
                usuarios: { $eq: 0 }
            }
        }
    ])

    Roles.deleteMany({ _id: { $in: roles.map(({ _id }) => _id) } })
        .then(async () => {
            return response.status(200).json({
                success: true,
                message: 'Eliminado correctamente'
            })
        })
        .catch((error) => {
            return response.status(400).json({
                success: false,
                error,
                message: 'No se pudo eliminar.'
            })
        });
}

exports.get = async (request, response) => {
    let rol = await Roles.findOne({ _id: request.params.rol_id }).lean()

    if (rol == null)
        return response.status(400).json({
            success: false,
            message: 'No existe el rol.'
        })

    return response.status(200).json({ ...rol, modulosPermisos })
}

exports.list = async ({ params, query }, response) => {


    // console.log('params', params)
    // console.log('params', params)
    console.log('params', query)
    let pipeline = []


    if (query.search) {
        let buscar = (query.search == undefined) ? '.*' : query.search + '.*'
        pipeline.push({
            '$match': {
                '$or': [
                    { 'nombre': new RegExp(buscar, "i") },
                ]
            }
        })
    }

    pipeline.push(
        {
            '$lookup': {
                'from': "usuarios",
                'localField': "_id",
                'foreignField': "rol_id",
                'as': "usuarios",
            }
        },
        {
            '$addFields': {
                'usuarios': { '$size': "$usuarios" }
            }
        },
    )

    let roles = await Roles.aggregatePaginate(Roles.aggregate(pipeline), {
        page: (query.page == undefined) ? 1 : query.page,
        limit: (query.limit == undefined) ? 10 : query.limit,
        // sort: { nombre: 1 },
    })
    response.status(200).json(roles);

};

exports.permissions = async ({ body }, response) => response.send(modulosPermisos)