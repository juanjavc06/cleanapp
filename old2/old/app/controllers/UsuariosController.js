const mongoose = require('mongoose')
const Usuarios = require('../../models/usuarios');
const Proyectos = require('../../models/proyectos');
const Prospectos = require('../../models/prospectos');
const Bitacora = require('../../models/bitacora');
const Roles = require('../../models/roles');
const Mail = require('../../app/Mail');
const mime = require('mime');

const axios = require('axios');
const { File, StorageLocations } = require('../../app/File');

const { ObjectId } = mongoose.Types;

/**
 * @class UsuariosController
 * @description Permite gestionar la colleccion de usuarios.
 * */
class UsuariosController {

    /**
        * @static
        * @memberof UsuariosController
        *
        * @function register
        * @description Registra un nuevo usuario en la base de datos
        * */
    static add = async ({ body, files, user: usr }, response) => {
        console.log('new user', body);
        console.log('new user', files);


        let user = new Usuarios(body);

        user.save()
            .then(async usuario => {

                if (files?.avatar) {
                    usuario.avatar = await File.add(files.avatar, {
                        path: StorageLocations.Usuarios.Avatar,
                        uid: usuario._id,
                    })
                    await usuario.save()
                }

                //Correo para generar una contraseña 
                await Usuarios.recoveryToken(usuario.email)
                    .then(async ({ user, password }) => {

                        let proyectos = await Proyectos.find({ _id: { $in: user.proyectos_permisos } })
                        proyectos = proyectos.map(p => p.nombre) // Solo ocupamos el nombre

                        const rol = await Roles.findOne({ _id: user.rol_id })

                        // Condiciones para el contenido de permisos para proyectos
                        const is_admin = rol.tipo === 1

                        // Si solo tenemos un proyecto
                        let proyecto
                        if (!is_admin && !user.proyectos_all && proyectos?.length === 1) {
                            proyecto = proyectos[0]
                        }

                        // Generamos el texto a mostrar si tenemos un listado de proyectos
                        if (!is_admin && !user.proyectos_all && proyectos?.length > 1) {
                            let popped = proyectos.pop()
                            proyectos = proyectos.join(', ') + ' y ' + popped
                        } else {
                            proyectos = undefined
                        }

                        const mail = new Mail({
                            subject: 'Bienvenido a Humanistics',
                            template: 'nuevo_usuario',
                            values: {
                                ...password.toObject(),
                                proyectos_all: !is_admin && user.proyectos_all,
                                proyectos,
                                proyecto,
                                is_admin,
                                usuario: usr.nombre
                            },
                            from_email: 'support@iseeyoutech.com',
                            user
                        })

                        await Bitacora.create({
                            accion: 'Create',
                            usuario: usr?._id,
                            objecto: user?._id,
                            coleccion: 'usuarios',
                            descripcion: `${usr?.nombre ?? ''} creó el usuario ${user?.nombre}`
                        })            

                        return mail.send()
                            .then((message) => console.log('message', message))
                            .catch((error) => console.log('error', error))
                    })
                    .catch(error => {
                        console.log('error al enviar correo de recuperacion', error)
                    })

                return response.status(200).json("Usuario creado exitosamente")
            })
            .catch(error => {
                console.log('¿error', error)
                return response.status(400).json("No se pudo crear")
            })
    };

    /**
    * @static
    * @memberof UsuariosController
    *
    * @function update
    * @description Actualiza la informacion de un usuario (no incluye la contraseña)
    *
    * */
    static update = async ({ body, params, files, user: usr }, response) => {
        console.log('body', body)
        console.log('body', params)
        console.log('files', files)

        Usuarios.findOne({ _id: body.usuario_id }).select('-password')
            .then(async (user) => {

                if (user == null) return response.status(404).json({ err, message: 'Usuario no encontrado!' })


                if (body.nombre) user.nombre = body.nombre;
                if (body.telefono) user.telefono = body.telefono;
                if (body.email) user.email = body.email;
                if (body.telefono !== undefined) user.telefono = body.telefono;
                if (body.rol_id !== undefined) user.rol_id = body.rol_id;
                if (body.color !== undefined) user.color = body.color;
                if (body.proyectos_permisos) {
                    user.proyectos_permisos = body.proyectos_permisos
                    user.proyectos_all = false
                } else if (body.proyectos_all) {
                    user.proyectos_permisos = []
                    user.proyectos_all = true
                }

                console.log("DATA", body)

                user.avatar = await File.update(files?.avatar, body.avatar, user.avatar, { path: StorageLocations.Usuarios.Avatar, uid: user._id, })

                user.save()
                    .then(async () => {

                        await Bitacora.create({
                            accion: 'Update',
                            usuario: usr?._id,
                            objecto: user?._id,
                            coleccion: 'usuarios',
                            descripcion: `${usr?.nombre ?? ''} actualizó el usuario ${user?.nombre}`
                        }) 

                        return response.status(200).json(user)
                    })
                    .catch(error => {
                        console.log(error)
                        return response.status(400).json('Usuario no actualizado!')
                    })
            })
            .catch((err) => {

                console.log('err', err);
                response.status(404).json('Usuario no encontrado!')
            });
    };

    /**
   * @static
   * @memberof UsuariosController
   *
   * @function updatePassword
   * @description Actualiza la contrasena de un usuario.
   * */
    static updatePassword = async (request, response) => {
        let body = request.body;
        let usr = request.user;

        console.log(body)
        if (body.id === undefined)
            body.id = request.user;

        if (body.old_password === body.password) {
            return response.status(400).json('La contraseña anterior coincide con la nueva contrasena.');
        }

        if (body.password !== body.password_confirm) {
            return response.status(400).json('Las contraseña nueva no coincide con la confirmación de la contraseña.')
        }
        Usuarios.findOne({ _id: body.id }, async (err, usuario) => {
            if (usuario == null)
                return response.status(404).json({ err, message: 'Usuario no encontrado!' });

            try {
                await Usuarios.login(usuario.email, body.old_password);
            }
            catch (e) {
                return response.status(400).json("La contraseña indicada no es la contrasena actual.")
            }

            await Bitacora.create({
                accion: 'Update',
                usuario: usr?._id,
                objecto: usuario?._id,
                coleccion: 'usuarios',
                descripcion: `${usr?.nombre ?? ''} actualizo la contraseña del usuario ${usuario?.nombre}`
            }) 

            usuario.password = body.password;
            usuario.save()
                .then(() => response.status(200).json('Usuario Actualizado!'))
                .catch(error => response.status(400).json('Usuario no actualizado!')
                )
        })
    };

    /**
    * @static
    * @memberof UsuariosController
    *
    * @function list
    * @description Lista todos los usuarios registrados.
    * */
    static list = async (request, response) => {
        const body = request.query;

        console.log('list asesores', body)

        let pipeline = [
            {
                $sort: { nombre: 1 }
            }
        ];


        if (body.search) {
            let buscar = (body.search == undefined) ? '.*' : body.search + '.*'

            pipeline.push({
                $match: {
                    $and: [
                        {
                            $or: [
                                { nombre: new RegExp(buscar, "i") },
                                { apellido: new RegExp(buscar, "i") },
                                { email: new RegExp(buscar, "i") }
                            ]
                        },
                    ]
                }

            })

        }


        Usuarios.aggregatePaginate(Usuarios.aggregate(pipeline), {
            page: (body.page == undefined) ? 1 : body.page,
            limit: (body.limit == undefined) ? 10 : body.limit,
            populate: ['rol_id'],
            select: ['-password'],
        })
            .then(data => response.send(data))
            .catch(error => response.status(400).json(error))

    };


    /**
     * @static
     * @memberof UsuariosController
     *
     * @function delete
     * @description Elimina un usuario
     * */
    static delete = async ({ params, user }, response) => {

        //No se puede eliminar asi mismo
        if (user._id.toString() === params.usuario_id.toString()) {
            return response.status(400).json({
                success: false,
                message: 'No se puede eliminar'
            })
        }

        await Usuarios.findOneAndDelete({ _id: params.usuario_id })
            .then(async (usuario) => {
                await Bitacora.create({
                    accion: 'Delete',
                    usuario: user?._id,
                    objecto: usuario?._id,
                    coleccion: 'usuarios',
                    descripcion: `${user?.nombre ?? ''} eliminó el usuario ${usuario?.nombre}`
                }) 
                //actualizar los prospectos asignados al usuario
                await Prospectos.updateMany(
                    { asignado_a: params.usuario_id },
                    { $set: { asignado_a: null } }
                )
                return response.status(200).json({
                    message: 'Eliminado correctamente'
                })
            })
            .catch((error) => {
                console.log("ERROR", error)
                return response.status(400).json(error)
            });

    };

    /**
     * @static
     * @memberof UsuariosController
     *
     * @function get
     * @description Obtiene la informacion de un usuario.
     * */
    static get = async ({ params, query }, response) => {
        Usuarios.findOne({ _id: params.usuario_id })
            .select('-password')
            .then(async user => {


                if (query.avatar)
                    try {
                        return response
                            .header("Content-Type", mime.getType(user.avatar.file))
                            .status(200)
                            .end(await (new File(user.avatar)).get());
                    } catch (error) {
                        console.log("error", error)
                        return response.status(400).send()
                    }


                if (user == null) throw "No existe el usuario"
                return response.status(200).json(user)
            })
            .catch((err) => {
                console.log('er', err);
                return response.status(400).json(err)
            })
    };

    static asesoresList = async ({ query, user }, response) => {

        let body = query;
        let pipeline = []

        console.log('buscando',body)
        //si no soy administrador
        if (body.search) {
            let buscar = (body.search == undefined) ? '.*' : body.search + '.*'

            pipeline.push(
                {
                    $match: {
                        nombre: new RegExp(buscar, "i")//{ $regex: , $options: 'i' }
                    }
                },
            )
        }

        //filtramos por usuarios que tengan asignado el proyecto
        if (body.proyecto_id) {
            pipeline.push(
                {
                    $match: {
                        proyectos_permisos: { $in: user.proyectos_permisos.map(e => new ObjectId(e)) }
                    }
                }
            )


        }

        pipeline.push(
            {
                '$lookup': {
                    'from': 'roles',
                    'localField': 'rol_id',
                    'foreignField': '_id',
                    'as': 'rol_id'
                }
            },
            {
                '$lookup': {
                    'from': 'prospectos',
                    'localField': '_id',
                    'foreignField': 'asignado_a',
                    'as': 'prospectos'
                }
            },
            {
                '$addFields': {
                    'prospectos': { '$size': "$prospectos" }
                }
            })






        if (body.sort) {
            switch (body.sort) {
                case '1':
                    pipeline.push({ $sort: { createdAt: -1 } })
                    break;
                case '2':
                    pipeline.push({ $sort: { createdAt: 1 } })
                    break;
                case '3':
                    pipeline.push({ $sort: { nombre: 1 } })
                    break;
                case '4':
                    pipeline.push({ $sort: { status: 1 } })
                    break;
            }
        }
        // console.log(require('util').inspect(pipeline, { showHidden: false, depth: null, colors: true }))

        Usuarios.aggregatePaginate(Usuarios.aggregate(pipeline), {
            page: (body.page == undefined) ? 1 : body.page,
            limit: 50,
            select: ['-password'],
        })
            .then(data => response.send(data))
            .catch(error => {
                console.log('e', error);
                response.status(400).json(error)
            })


    }

}

module.exports = UsuariosController