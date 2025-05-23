const mongoose = require('mongoose');

const Citas = require('../../models/citas')
const Proyectos = require('../../models/proyectos')
const Prospectos = require('../../models/prospectos')
const Bitacora = require('../../models/bitacora');
const ProspectosActualizaciones = require('../../models/prospecto_actualizaciones')
const { query, body } = require('express-validator')
const { ObjectId } = mongoose.Types
const { Automatizacion, EventosList } = require('../../app/Automatizaciones');


const moment = require('moment-timezone')
moment.tz.setDefault("America/Mexico_City")

/**
 *
 *
 * @class ProjectsController
 *
 * Sirve para administrar proyectos
 */
class CitasController {


    /**
     * @
     * @memberof CitasController
     *
     * @method add
     * @description Agrega un nueva cita.
     *
     * @request Peticion enviada al servidor desde el front
     * @response Respuesta desde el servidor al front
     */
    static add = async ({ body, user }, response) => {
        let hora
        console.log("citas add body=>>>>>>>>", body);
        if (body.hora) {
            hora = body.hora.split(':');
        }

        let prospecto = await Prospectos.findOne({ _id: body.prospecto_id })


        let fecha_agendada = new Date(body.fecha)

        fecha_agendada = moment(fecha_agendada, 'YYYY-MM-DD').set({ hour: hora[0], minute: hora[1] });

        let cita = new Citas({
            prospecto_id: prospecto._id,
            proyecto_id: body.proyecto_id ?? prospecto.proyecto_id,
            asesor_id: body.asesor_id,
            usuario_id: user._id,
            fecha: fecha_agendada,
            duracion: body.duracion,
            estatus: body.estatus,
            descripcion: body.descripcion,
        });

        if (body.estatus == 3 || body.estatus == '3') {
            if (body.feedback !== undefined) cita.feedback = body.feedback;
            if (body.asistio !== undefined) cita.asistio = body.asistio;
            if (body.valoracion !== undefined) cita.valoracion = body.valoracion;
        }

        cita.save()
            .then(async cita => {

                let prospecto = await Prospectos.findOne({ _id: cita.prospecto_id })
                let visitas = prospecto.visitas;
                if (visitas < 5)
                    prospecto.visitas = visitas + 1;

                await prospecto.save()
                let cita_main = await ProspectosActualizaciones.create({
                    usuario: user._id,
                    prospecto_id: cita.prospecto_id,
                    cita_id: cita._id,
                    entrada: `Se ha creado una nueva cita para ${prospecto?.nombre} el día ${moment(cita.fecha).format('DD-MM-YYYY HH:mm')} `,
                    automatico: true
                });
                await Bitacora.create({
                    accion: 'Create',
                    usuario: user?._id,
                    objecto: cita._id,
                    coleccion: 'citas',
                    descripcion: `${user?.nombre ?? ''} creó la cita para ${prospecto.nombre} el día ${moment(cita.fecha).format('DD-MM-YYYY HH:mm')}`
                })
                if (cita.estatus == 3) {
                    let texto;

                    if (cita.asistio)
                        texto = `${user.nombre} asignó a la visita del ${moment(cita.fecha).format('DD-MM-YYYY HH:mm')} un feedback de: ${cita.feedback ?? "N/A"} con la valoración de ${cita.valoracion} de 5.`
                    else
                        texto = `${user.nombre} dio estipulo que el prospecto no asistió a la visita de la fecha ${moment(cita.fecha).format('DD-MM-YYYY HH:mm')}`

                    let respuesta_update = await ProspectosActualizaciones.create({
                        usuario: user._id,
                        prospecto_id: body.prospecto_id,
                        entrada: texto,
                        automatico: true,
                        cita_id: cita._id,
                        is_respuesta: true
                    });

                    cita_main.respuestas = [respuesta_update._id]

                    cita_main.save()
                }


                Automatizacion.create()
                    .agregarEvento(EventosList.AgendaCita)
                    .agregarProspecto(prospecto)
                    .exec()
                    .then(e => {
                        console.log('ejecutado', e);
                    })
                    .catch(e => {
                        console.log('error automatizacion', e);
                    })

                return response.status(200).json(cita)
            })
            .catch(error => {
                console.log("Error : ", error)
                response.status(400).json('Error al guardar la cita')
            }
            )
    };

    /**
     * @
     * @memberof CitasController
     *
     * @method update
     * @description Actualiza una cita.
     *
     * @request Peticion enviada al servidor desde el front
     * @response Respuesta desde el servidor al front
     */
    static update = async ({ body, user }, response) => {

        console.log(body)
        Citas.findOne({ _id: new ObjectId(body.id) })
            .then(cita => {

                if (body.arrastrada) {
                    console.log('arrastrada')
                    cita.fecha = moment(cita.fecha).set({ month: body.mes, date: body.dia, year: body.year })
                    cita.fecha = moment(cita.fecha).set({ month: body.mes, date: body.dia, year: body.year, hour: body.hour, minute: body.minute })
                    cita.duracion = body.duracion
                    console.log(cita.fecha)
                }

                if (body.prospecto_id !== undefined) cita.prospecto_id = body.prospecto_id;
                if (body.proyecto_id !== undefined) cita.proyecto_id = body.proyecto_id;
                if (body.asesor_id !== undefined) cita.asesor_id = body.asesor_id;

                if (body.fecha !== undefined) cita.fecha = body.fecha
                if (body.duracion !== undefined) cita.duracion = body.duracion;
                if (body.estatus !== undefined) cita.estatus = body.estatus;

                if (body.descripcion !== undefined) cita.descripcion = body.descripcion;
                cita.save()
                    .then(async cita => {
                        const prospecto = await Prospectos.findOne({ _id: cita.prospecto_id })

                        await Bitacora.create({
                            accion: 'Update',
                            usuario: user?._id,
                            objecto: cita._id,
                            coleccion: 'citas',
                            descripcion: `${user?.nombre ?? ''} actualizó la cita para ${prospecto?.nombre ?? ""} del día ${moment(cita.fecha).format('DD-MM-YYYY HH:mm')}`
                        })

                        return response.status(200).json(cita)
                    })
                    .catch(error => {
                        console.log("Error", error)
                        response.status(400).json('Error al actualizar la cita')
                    })
            })
            .catch(error => {
                console.log("Error", error)
                response.status(400).json('Error al actualizar la cita')
            }
            )
    };

    /**
     * @
     * @memberof CitasController
     *
     * @method delete
     * @description Elimina una cita
     *
     * @request Si elimina un departamento ELMINARA A TODOS SUS USUARIOS!!!!
     * @response Respuesta desde el servidor al front
     */
    static delete = async (request, response) => {
        Citas.findOneAndDelete({ _id: request.query.id })
            .then(async cita => {
                const prospecto = await Prospectos.findOne({ _id: cita.prospecto_id })
                await Bitacora.create({
                    accion: 'Delete',
                    usuario: user?._id,
                    objecto: cita._id,
                    coleccion: 'citas',
                    descripcion: `${user?.nombre ?? ''} eliminó la cita para ${prospecto.nombre ?? ""} del día ${moment(cita.fecha).format('DD-MM-YYYY HH:mm')}`
                })
                response.status(200).json({
                    success: true,
                    message: "Se ha eliminado la cita"
                })
            })
            .catch(error => {

                console.log(error)
                response.status(400).json({
                    success: false,
                    // error: error
                    // error: MongooseValidationErrorHandler(error, { humanize: true, capitalize: true }),
                })
            })
    };

    /**
     * @
     * @memberof CitasController
     *
     * @method get
     * @description Obtiene una cita
     *
     * @request Informacion de la solicitud
     * @response Respuesta desde el servidor al front
     */
    static get = async ({ body }, response) => {
        console.log("query get cita", body)
        Citas.findOne({ _id: body.params.id }).populate(['proyecto_id', 'asesor_id', 'prospecto_id'])
            .then(automatizacion => {
                console.log(automatizacion)
                response.status(200).json(automatizacion)
            })
            .catch(error => {
                console.log(error)
                response.status(400).json(error)
            })
    };

    /**
     * @static
     * @memberof CitasController
     *
     * @method getCalendario
     * @description Obtiene un listado de citas dentro del rango que se muestra en el calendario
     *
     * @request Informacion de la solicitud
     * @response Respuesta desde el servidor al front
     */
    static getCalendario = async ({ body, user }, response) => {

        console.log("body citas calendario", body)

        let { proyecto_id } = body

        let pipeline = []

        if (user?.rol_id?.tipo === 2) {
            pipeline.push({
                $match: {
                    asesor_id: new ObjectId(user._id)
                }
            })
        }

        if (proyecto_id) {
            pipeline.push({
                '$match': {
                    'proyecto_id': new ObjectId(proyecto_id)
                }
            })
        }

        pipeline.push(
            {
                '$match': {
                    'fecha': {
                        '$gte': moment(body.start).toDate(),
                        '$lte': moment(body.end).toDate()
                    }
                }
            },
            {
                '$lookup': {
                    'from': 'prospectos',
                    'localField': 'prospecto_id',
                    'foreignField': '_id',
                    'as': 'prospecto_id'
                }
            },
            {
                '$lookup': {
                    'from': 'proyectos',
                    'localField': 'proyecto_id',
                    'foreignField': '_id',
                    'as': 'proyecto_id'
                }
            },
            {
                '$lookup': {
                    'from': 'usuarios',
                    'localField': 'asesor_id',
                    'foreignField': '_id',
                    'as': 'asesor_id'
                }
            },
            {
                '$addFields': {
                    'prospecto_id': {
                        '$arrayElemAt': [
                            '$prospecto_id', 0
                        ]
                    },
                    'proyecto_id': {
                        '$arrayElemAt': [
                            '$proyecto_id', 0
                        ]
                    },
                    'asesor_id': {
                        '$arrayElemAt': [
                            '$asesor_id', 0
                        ]
                    }
                }
            })


        let citas = await Citas.aggregate(pipeline)


        return response.status(200).json({ citas })

    }

    /**
     * @
     * @memberof CitasController
     *
     * @method get
     * @description Obtiene una cita
     *
     * @request Informacion de la solicitud
     * @response Respuesta desde el servidor al front
     */
    getDiasDisponibles = async ({ body, query }, response) => {

        const { day = new Date(), proyecto_id } = query

        let proyecto = await Proyectos.findOne({ _id: proyecto_id })
        if (proyecto == null)
            return response.status(400).send("Proyecto no encontrado")


        let { horarios } = proyecto

        if (!horarios)
            horarios = {}

        let inicioRango = moment(day).subtract(6, "week")
        let finRango = moment(day).add(6, "week")

        let fechaActual = inicioRango

        let diasDiccionario = {}

        let horasDisponibles = []
        while (fechaActual.isBefore(finRango)) {
            //Necesitamos revisar las horas disponiblñes
            fechaActual.add(1, "day")

            let fechaDisponible = fechaActual.isAfter(moment().subtract(1, "day"))

            if (
                //Si la fecha está disponible
                fechaDisponible &&
                // Y hay horarios disponibles para ese dia
                Array.isArray(horarios[fechaActual.day()]) && horarios[fechaActual.day()].length > 0) {
                //Necesitamos hacer un split de horarios
                for (const horario of horarios[fechaActual.day()]) {
                    let momentInicio = moment(fechaActual.format("YYYY-MM-DD") + " " + horario.hora_inicio, "YYYY-MM-DD HH:mm")
                    let momentoFin = moment(fechaActual.format("YYYY-MM-DD") + " " + horario.hora_fin, "YYYY-MM-DD HH:mm")

                    let horasHorario = {}
                    while (momentInicio.isBefore(momentoFin)) {
                        horasHorario[momentInicio.format("HH:mm")] = true

                        momentInicio.add(1, "hour")
                    }

                    let citas = await Citas.aggregate([
                        {
                            $match: {
                                proyecto_id: new ObjectId(proyecto_id)
                            }
                        },
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        {
                                            $gt: ["$fecha", {
                                                $dateFromString: {
                                                    dateString: momentInicio.format("YYYY-MM-DD HH:mm"),
                                                    format: "%Y-%m-%d %H:%M"
                                                }
                                            }]
                                        },
                                        {
                                            $lt: ["$fecha", {
                                                $dateFromString: {
                                                    dateString: momentoFin.format("YYYY-MM-DD HH:mm"),
                                                    format: "%Y-%m-%d %H:%M"
                                                }
                                            }]
                                        }
                                    ]
                                }
                            }
                        },
                        {
                            $addFields: {
                                horaCita: { $dateToString: { format: "%H:%M", date: "$fecha", timezone: "+04:30" } }
                            }
                        }
                    ])
                    if (Object.keys(horasHorario).length < horasHorario.length)
                        fechaDisponible = true


                    if (moment(day).format("YYYY-MM-DD") == fechaActual.format("YYYY-MM-DD")) {

                        for (const cita of citas)
                            if (horasHorario[cita.horaCita])
                                delete horasHorario[cita.horaCita]


                        horasDisponibles = [
                            ...horasDisponibles,
                            ...Object.keys(horasHorario)
                        ]
                    }
                }
            } else
                fechaDisponible = false

            diasDiccionario[fechaActual.format("YYYY-MM-DD")] = fechaDisponible
        }

        // console.log("horasDisponibles", horasDisponibles)
        if (moment().format("YYYY-MM-DD") == moment(day).format("YYYY-MM-DD")) {
            horasDisponibles = horasDisponibles.filter(horaDisponible => moment(horaDisponible, "HH:mm").isAfter(moment().add(2, "hour")))

            if (horasDisponibles.length < 1)
                diasDiccionario[moment(day).format("YYYY-MM-DD")] = false
        }


        response.send({
            dias: diasDiccionario,
            horas: horasDisponibles
        })

    };

    /**
     *
     *
     * @static
     * @memberof CitasController
     * @description Añade el feedback de la cita
     */
    static feedback = async ({ body, user }, response) => {

        console.log('feedback', body)
        Citas.findOne({ prospecto_id: body.prospecto_id, _id: body.id })
            .then(cita => {

                if (body.feedback !== undefined) cita.feedback = body.feedback;
                if (body.asistio !== undefined) cita.asistio = body.asistio;
                if (body.valoracion !== undefined) cita.valoracion = body.valoracion;


                //se actualiza el estatus de la cita, si no se ha actualizado previamente
                cita.estatus = 3;
                cita.save()
                    .then(async _cita => {
                        console.log('_cita', _cita)
                        let texto;

                        if (_cita.asistio)
                            texto = `${user.nombre} asignó a la visita del ${moment(_cita.fecha).format('DD-MM-YYYY HH:mm')} un feedback de: ${_cita.feedback ?? "N/A"} con la valoración de ${_cita.valoracion} de 5.`
                        else
                            texto = `${user.nombre} dio estipulo que el prospecto no asistió a la visita de la fecha ${moment(cita.fecha).format('DD-MM-YYYY HH:mm')}`

                        let main_update = await ProspectosActualizaciones.findOne({ cita_id: body.id, automatico: true })

                        let respuesta_update = await ProspectosActualizaciones.create({
                            usuario: user._id,
                            prospecto_id: body.prospecto_id,
                            entrada: texto,
                            automatico: true,
                            cita_id: body.id,
                            is_respuesta: true
                        });



                        main_update.respuestas = [respuesta_update._id]

                        main_update.save()
                        return response.status(200).json(_cita)
                    })
                    .catch(error => {
                        console.log("Error", error)
                        response.status(400).json(error)
                    })

            })
            .catch(error => {
                console.log('error', error)
                return response.status(200).json(error)

            })
    }

}

module.exports = CitasController;

