const fs = require('fs');
const mongoose = require('mongoose');
const ProspectosActualizaciones = require('../../models/prospecto_actualizaciones')


const { ObjectId } = mongoose.Types
const { File, StorageLocations } = require('../File');
module.exports = function Actualizaciones(io, socket) {

    /**
    * 
    * @on enter-prospecto
    * @description cuando un usuario entre a ver el detalle de un prospecto, se busca un grupo llamado como el id ,
    * del prospecto, para que se una a la sala,
    */
    socket.on('/admin/prospecto/join', async (id) => {
        console.log('------------------------------')

        console.log('/admin/prospecto/join', id)
        console.log('------------------------------')

        if (id != null) {
            socket.join(`${id}`);
            io.in(`${id}`).emit('sucessful', await list({ id: id }))
        }
        else {
            socket.emit("error", {
                error_code: "Not Found",
                message: "Error entrar al chat del prospecto, no se encontro"
            })

        }

    })

    /**
     * 
     * @on /admin/prospecto/message/add
     * @param {*} body 
     * @description al añadir una actualizacion se guarda el mensaje y se emite la lista
     */
    socket.on('/admin/prospecto/message/add', (body) => {

        if (body.entrada)
            body.is_comment = true;

        console.log('nuevo mensaje a prospecto', body)
        if (body?.files) {
            body.adjuntos = Array.isArray(body.files) ? body.files : [body.files];
        }
        console.log('nuevo mensaje a prospecto', body.adjuntos)

        ProspectosActualizaciones.create(body)
            .then(async message => {

                console.log('message new', message)
                let msm = await ProspectosActualizaciones.findOne({ _id: message._id }).populate('usuario')
                io.in(`${body.prospecto_id}`).emit('/admin/prospecto/message/add', msm)
            })
            .catch(error => {
                console.log('error', error)
                socket.emit("error", {
                    error_code: 'Error',
                    message: error
                })
            })


    })

    /**
   * 
   * @on /admin/prospecto/message/update
   * @param {*} body 
   * @description Editar la actualizacion y enviarla de regreso editada
   */
    socket.on('/admin/prospecto/message/update', (body) => {



        console.log('editando mensaje ', body)


        ProspectosActualizaciones.findOne({ _id: body.message_id })
            .then(async message => {

                message.entrada = body.entrada;
                if (body.entrada)
                    message.is_comment = true;

                if (body?.files) {
                    body.adjuntos = Array.isArray(body.files) ? body.files : [body.files];
                    message.files = body.adjuntos
                }

                message.save()
                    .then(m => {
                        io.in(`${body.prospecto_id}`).emit('/admin/prospecto/message/update', m)

                    })
                    .catch(error => {
                        console.log('error', error)
                        socket.emit("error", {
                            error_code: 'Error',
                            message: error
                        })
                    })
            })
            .catch(error => {
                console.log('error', error)
                socket.emit("error", {
                    error_code: 'Error',
                    message: error
                })
            })


    })


    /**
  * 
  * @on /admin/prospecto/message/delete
  * @param {*} body 
  * @description Elimina la actualizacion 
  */
    socket.on('/admin/prospecto/message/delete', async (body) => {
        console.log('eliminando mensaje ', body)
        await ProspectosActualizaciones.findOneAndDelete({ _id: body.message_id })
            .then(message => {
                console.log('se elimino mensaje',)
                io.in(`${body.prospecto_id}`).emit('/admin/prospecto/message/delete', body.message_id)
            })
            .catch(error => {
                console.log('error', error)
                socket.emit("error", {
                    error_code: 'Error',
                    message: error
                })
            })


    })
    /**
     * 
     * @on /admin/prospecto/message/delete/file
     * @description Elimina un archivo del sistema
     * */
    socket.on('/admin/prospecto/message/delete/file', async (prospecto_id, file) => {
        fs.unlink(StorageLocations.Prospectos.Chat + `/${prospecto_id}/${file}`, function (error) {
            if (error) {
                console.error('Error al eliminar el archivo:', error);
                io.in(`${prospecto_id}`).emit('/admin/prospecto/message/delete')
            } else {
                socket.emit("error", {
                    error_code: 'Error',
                    message: error
                })
            }
        })
    })

    /**
     * 
     * @on /admin/prospecto/message/list
     * @param {page,limit,id} body 
     * @description envia un mensaje a todos los integrantes de una sala de un prospecto
     */
    socket.on('/admin/prospecto/messages', async (body) => {
        console.log('/admin/prospecto/messages pa', body)
        io.in(`${body.id}`).emit('/admin/prospecto/message/list', await list(body));
    })


    /**
     * 
     * @on /admin/prospecto/leave
     * @param {String} id
     * @description cuando un usuario deja de ver el prospecto, se sale de la sala del mismo
     */
    socket.on('/admin/prospecto/leave', (id) => {
        console.log('-------------------------------')
        console.log('/admin/prospecto/leave', id)
        console.log('-------------------------------')

        if (id) {
            socket.leave(`${id}`)
        }
        else {
            socket.emit("error", {
                error_code: 'Error',
                message: 'Error salir al chat del prospecto, no se encontro'
            })
        }
    });

    const list = async (body) => {

        const { page, limit, id } = body;
        let pipeline = [
            {
                $match: {
                    prospecto_id: new ObjectId(id)
                }
            },
            {
                $match: {
                    $or: [
                        { is_respuesta: false },
                        { is_respuesta: null },
                    ]
                }
            },
            {
                $lookup: {
                    from: 'usuarios',
                    foreignField: '_id',
                    localField: "usuario",
                    as: "usuario"
                }
            },
            {
                $lookup: {
                    from: 'prospectos_actualizaciones',
                    localField: 'respuestas',
                    foreignField: '_id',
                    as: 'respuestas'
                }
            },
            {
                $addFields: {
                    'usuario': {
                        '$arrayElemAt': [
                            '$usuario', 0
                        ]
                    }
                }
            },
            {
                $lookup: {
                    from: 'citas',
                    foreignField: '_id',
                    localField: "cita_id",
                    as: "cita_id"
                }
            },
            {
                $addFields: {
                    'cita_id': {
                        '$arrayElemAt': [
                            '$cita_id', 0
                        ]
                    }
                }
            }, {
                $sort: {
                    createdAt: -1
                }
            }
        ]
        let data = await ProspectosActualizaciones.aggregatePaginate(ProspectosActualizaciones.aggregate(pipeline), {
            page: (page == undefined) ? 1 : parseInt(page),
            limit: (limit == undefined) ? 25 : parseInt(limit),
        });

        data.data = data.data.reverse();
        return data
    }



}
