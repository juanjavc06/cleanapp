
//LIBRERIAS
const mongoose = require('mongoose')
// const mime = require('mime')
const mime = require('mime-types')
//MODELOS
const Usuarios = require('../models/users.model');
//COMPONENTES
const Mail = require('../config/mail');
const { File, StorageLocations } = require('../config/file');
const { hasPermissionBoolean, Permisos } = require('../config/permissions');


const { ObjectId } = mongoose.Types;

exports.save = async (req, res) => {
    const { body, files } = req
    let user = await Usuarios.findOne({ _id: body.usuario_id }).select('-password')
    if (user == null) {

        if (!hasPermissionBoolean(req, res, Permisos.usuarios.create)) return

        let userEmail = await Usuarios.findOne({ email: body.email })
        if (userEmail != null)
            return res.status(400).json({ message: "Ya existe el usuario" })
        let user = new Usuarios(body);
        user.save()
            .then(async usuario => {
                if (req.files?.avatar) {

                    print('files.avatar', files.avatar)
                    usuario.avatar = await File.add(files.avatar, {
                        path: StorageLocations.Usuarios.Avatar,
                        uid: usuario._id,
                    })
                    await usuario.save()
                }
                //Correo para generar una contraseña 
                await Usuarios.recoveryToken(usuario.email)
                    .then(({ user, password }) => {
                        const mail = new Mail({
                            subject: 'Bienvenido a Irkaplas',
                            template: 'welcome',
                            values: password.toObject(),
                            user
                        })
                        return mail.send()
                            .then((message) => res.status(200).json("Creado exitosamente"))
                            .catch(error => {
                                console.log('error al enviar correo de recuperacion', error)
                                return res.status(400).json({ message: "No se puedo enviar el mensaje de recuperación" })
                            })
                    })
                    .catch(error => {
                        console.log('error recovery token', error)
                        return res.status(400).json({ message: "No se pudo generar el token de recuperación" })
                    })
            })
            .catch(error => {
                console.log('¿error', error)
                return res.status(400).json({
                    succes: false,
                    error,
                })
            })

    } else {
        //Si no tiene el permiso, devuelve false, caso contrario true
        if (!hasPermissionBoolean(req, res, Permisos.usuarios.edit)) return

        console.log('files.avatar', files)

        if (user == null) return response.status(404).json({ err, message: 'Usuario no encontrado!' })

        if (body.nombre !== undefined) user.nombre = body.nombre;
        if (body.apellidos !== undefined) user.apellidos = body.apellidos;
        if (body.email !== undefined) user.email = body.email;
        if (body.telefono !== undefined) user.telefono = body.telefono;
        if (body.activo !== undefined) user.activo = body.activo;
        if (body.departamento !== undefined) user.departamento = body.departamento;
        if (body.rol_id !== undefined) user.rol_id = body.rol_id

        console.log({ files })
        console.log({ body })

        if (!body.avatar || body.avatar == null) {
            try {
                await user.avatar.delete()
                user.avatar = null
            } catch (error) {
                console.log('error', error)
            }
        }

        if (files?.avatar) {
            user.avatar = await File.add(files.avatar, {
                path: StorageLocations.Usuarios.Avatar,
                uid: user._id,
            })
        }



        user.save()
            .then(() => {
                return res.status(200).json(user)
            })
            .catch(error => {
                console.log(error)
                return res.status(400).json({
                    success: false,
                    errors: ErrorHandler(error, { capitalize: true, humanize: true }),
                    message: 'Usuario no actualizado!',
                })
            })

    }
}



exports.updatePassword = async (request, response) => {
    let body = request.body;


    if (body.id === undefined)
        body.id = request.user;

    if (body.old_password === body.password) {
        return response.status(400).json({
            success: false,
            error: 'La contraseña anterior coincide con la nueva contrasena.'
        });
    }

    if (body.password !== body.password_confirm) {
        return response.status(400).json({
            success: false,
            error: 'Las contraseña nueva no coincide con la confirmación de la contraseña.'
        });
    }
    Usuarios.findOne({ _id: body.id }, async (err, usuario) => {
        if (usuario == null)
            return response.status(404).json({ err, message: 'Usuario no encontrado!' });

        try {
            await Usuarios.login({ email: usuario.email, password: body.old_password });
        }
        catch (e) {
            return response.status(400).json({
                success: false,
                message: "La contraseña indicada no es la contrasena actual."
            })
        }

        usuario.password = body.password;
        usuario.save()
            .then(() => response.status(200).json({ success: true, message: 'Usuario Actualizado!' }))
            .catch(error => response.status(400).json({
                success: false,
                errors: ErrorHandler(error, { capitalize: true, humanize: true }),
                message: 'Usuario no actualizado!',
            })
            )
    })
};

exports.list = async (request, response) => {
    const body = request.query;
    let buscar = (body.search == undefined) ? '.*' : body.search + '.*'

    let pipeline = [
        {
            $sort: { nombre: 1 }
        }
    ]

    if (body.search) {
        pipeline.push({
            $match: {
                $and: [
                    {
                        $or: [
                            { nombre: new RegExp(buscar, "i") },
                            { apellidos: new RegExp(buscar, "i") },
                            { email: new RegExp(buscar, "i") }
                        ]
                    },
                ]
            }

        })



    }



    if (body.activo && body.activo != null) {
        pipeline.push({
            '$match': {
                'activo': body.activo == 'true'//Boolean()
            }
        })
    }

    console.log('pipeline', pipeline)
    pipeline.push(
        {
            $lookup: {
                from: 'roles',
                localField: 'rol_id',
                foreignField: '_id',
                as: 'rol_id',
            }
        },
        {
            $lookup: {
                from: 'sesiones',
                let: {
                    usuario_id: "$_id"
                },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $eq: ["$$usuario_id", "$usuario_id"] },

                                ]
                            }
                        }
                    },
                    {
                        $sort: {
                            createdAt: -1
                        }
                    }
                ],
                as: 'ultima_sesion',
            }
        },
        {
            $addFields: {
                rol_id: {
                    $arrayElemAt: ["$rol_id", 0]
                },
                ultima_sesion: {
                    $arrayElemAt: ["$ultima_sesion", 0]
                },
            }
        },
    )

    return response.status(200).json(await Usuarios.aggregatePaginate(Usuarios.aggregate(pipeline), {
        page: (body.page == undefined) ? 1 : body.page,
        limit: (body.limit == undefined) ? 10 : body.limit,
        select: ['-password'],
    }));
};


exports.delete = async ({ params, user }, response) => {

    //No se puede eliminar asi mismo
    if (user._id.toString() === params.usuario_id.toString()) {
        return response.status(400).json({
            success: false,
            message: 'No se puede eliminar'
        })
    }

    Usuarios.deleteOne({ _id: params.usuario_id })
        .then(async user => {
            // await user.delete()

            return response.status(200).json({
                success: true,
                message: '¡Usuario Eliminado!'
            })
        })
        .catch(function (error) {
            return response.status(400).json({
                success: false,
                message: handleError(err)
            })
        })



};

exports.get = async ({ params, originalUrl, query }, response) => {

    console.log('params', params)
    Usuarios.findOne({ _id: params.usuario_id })
        .select('-password')
        .then(async user => {
            if (query.avatar) {

                let file = user.avatar

                if (file == null) return response.status(400).json({
                    message: 'No existe el avatar de la transacción.'
                });

                return response
                    .header("Content-Type", mime.extension(file))
                    .status(200)
                    .end(await file.get());
            }
            return response.status(200).json(user)
        })
        .catch((err) => {
            console.log('e', err)
            return response.status(400).json({
                message: 'No existe el usuario.',
            })
        })
        ;

};

