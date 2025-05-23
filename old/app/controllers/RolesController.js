const mongoose = require('mongoose')

const Roles = require('../../models/roles')
const Usuarios = require('../../models/usuarios')
const Bitacora = require('../../models/bitacora');
const { modulosPermisos } = require('../Permissions')

const { ObjectId } = mongoose.Types;
/**
 * @class RolesController
 * @description
 */
class RolesController {

    static add = async ({ body, user }, response) => Roles.create(body)
        .then(async (rol) => {
            await Bitacora.create({
                accion: 'Create',
                usuario: user?._id,
                objecto: rol._id,
                coleccion: 'roles',
                descripcion: `${user?.nombre ?? ''} creó el rol ${rol.nombre}`
            })

            return response.status(200).json(rol)
        })
        .catch(error => response.status(400).json({ error }))


    static update = async ({ body, user }, response) => {
        Roles.findOne({ _id: body.rol_id })
            .then(async rol => {
                if (body.nombre) rol.nombre = body.nombre;
                if (body.descripcion) rol.descripcion = body.descripcion;
                if (body.permisos && rol.editable === true) rol.permisos = body.permisos;
                if (body.tipo && rol.editable === true) rol.tipo = body.tipo;
                rol.save()
                    .then(async (rol) => {
                        await Bitacora.create({
                            accion: 'Update',
                            usuario: user?._id,
                            objecto: rol._id,
                            coleccion: 'roles',
                            descripcion: `${user?.nombre ?? ''} creó el rol ${rol.nombre}`
                        })
            
                        return response.status(200).json(rol)
                    })
                    .catch(error => response.status(400).json(error))
            })
            .catch(error => response.status(404).json(error))
    };

    static delete = async ({ query, user }, response) => {
        const { rol_id } = query

        let usuarios = await Usuarios.countDocuments({ rol_id })

        if (usuarios > 0) {
            return response.status(403).json({
                success: false,
                message: 'El rol tiene usuarios asignados'
            })
        }
        Roles.findOneAndDelete({ _id: rol_id })
            .then(async (rol) => {
                await Bitacora.create({
                    accion: 'Delete',
                    usuario: user?._id,
                    objecto: rol._id,
                    coleccion: 'roles',
                    descripcion: `${user?.nombre ?? ''} creó el rol ${rol.nombre}`
                })
    
                return response.status(200).json(rol_id)
            })
            .catch((error) => {
                return response.status(400).json(error)
            });
    };


    static get = async (request, response) => {
        let rol = await Roles.findOne({ _id: request.params.rol_id }).lean()

        if (rol == null)
            return response.status(400).json('No existe el rol.')

        return response.status(200).json({ ...rol, modulosPermisos })
    };

    static list = async ({ body }, response) => {

        let pipeline = []

        console.log('list roles',body)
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
            }
        )

        let roles = await Roles.aggregatePaginate(Roles.aggregate(pipeline), {
            page: (body.page == undefined) ? 1 : body.page,
            limit: (body.limit == undefined) ? 10 : body.limit,
            sort: { nombre: 1 },
        })
        response.status(200).json(roles);

    };


    /**
     *
     *
     * @static
     * @param {*} { body }
     * @param {*} response
     * @memberof RolesController
     * 
     * @description Devuelve la lista de permisos
     */
    static permissions = async ({ body }, response) => response.send(modulosPermisos)

}

module.exports = RolesController;