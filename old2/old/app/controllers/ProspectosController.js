const mongoose = require('mongoose');
const Usuarios = require('../../models/usuarios');
const Prospectos = require('../../models/prospectos');
const Proyectos = require('../../models/proyectos');
const Estatuses = require('../../models/estatus');
const ProspectosActualizaciones = require('../../models/prospecto_actualizaciones')
const Estatus = require('../../models/estatus');
const Citas = require('../../models/citas');
const Bitacora = require('../../models/bitacora');
const csv = require('csv');
const Mail = require('../../app/Mail');
const fs = require('fs');
const mime = require('mime')

const moment = require('moment-timezone')
moment.tz.setDefault("America/Mexico_City")


const Decimal = require('decimal.js');

const { StorageLocations, File } = require('../../app/File');
const { Automatizacion, EventosList } = require('../../app/Automatizaciones');
const { ObjectId } = mongoose.Types

/**
 *
 *
 * @class ProspectosController
 *
 * Sirve para administrar prospectos
 */
class ProspectosController {

    /**
     * @static
     * @memberof ProspectosController
     *
     * @method add
     * @description Agrega un nuevo prospecto.
     *
     * @request Peticion enviada al servidor desde el front
     * @response Respuesta desde el servidor al front
     */
    static add = async ({ body, user }, response) => {

        console.log('add', body)
        let prospecto = new Prospectos(body);


        if (body.contesto) {
            prospecto.contesto.whatsapp = body?.contesto?.includes('whatsapp');
            prospecto.contesto.telefono = body?.contesto?.includes('telefono');
            prospecto.contesto.email = body?.contesto?.includes('email');
        }

        if (body.contacto) {
            prospecto.contacto.whatsapp = body?.contacto?.includes('whatsapp');
            prospecto.contacto.telefono = body?.contacto?.includes('telefono');
            prospecto.contacto.email = body?.contacto?.includes('email');
        }

        let probabilidad = 0;

        if (prospecto.presupuesto)
            probabilidad = Decimal(probabilidad).add(50);



        prospecto.usuario_id = user._id;
        prospecto.asignado_a = [body.asignado_a]

        //Si es vendedor se relaciona automaticamente
        if (user?.rol_id?.tipo != 1) {
            prospecto.asignado_a = user._id
        }

        //probabilidad
        let interes = body.interes !== undefined ? body.interes : 0;
        let visitas = body.visitas !== undefined ? body.visitas : 0;

        let acumulador = 0

        acumulador += Object?.values(prospecto.contacto)?.filter(value => value === true).length;
        acumulador += Object?.values(prospecto.contesto)?.filter(value => value === true).length;
        acumulador += Number(interes)
        acumulador += Number(visitas)

        probabilidad = Decimal(acumulador).div(32).mul(100);
        prospecto.probabilidad = probabilidad.round().toNumber()
        prospecto.save()
            .then(async prospecto => {

                await ProspectosActualizaciones.create({
                    usuario: user._id,
                    prospecto_id: prospecto._id,
                    entrada: `${user.nombre} ha creado el prospecto.`
                })
                await Bitacora.create({
                    accion: 'Create',
                    usuario: user?._id,
                    objecto: prospecto._id,
                    coleccion: 'prospectos',
                    descripcion: `${user?.nombre ?? ''} creó al prospecto ${prospecto?.nombre}`
                })

                Automatizacion.create()
                    .agregarEvento(EventosList.NuevoProspecto.Humanistics)
                    .agregarProspecto(prospecto)
                    .exec()
                    .then(e => {
                        console.log('ejecutado', e);
                    })
                    .catch(e => {
                        console.log('error', e);
                    })


                return response.status(200).json(prospecto)
            })
            .catch(error => {
                console.log('error', error)
                response.status(400).json(error)
            })
    };

    /**
     * @static
     * @memberof ProspectosController
     *
     * @method update
     * @description Actualiza una prospecto.
     *
     * @request Peticion enviada al servidor desde el front
     * @response Respuesta desde el servidor al front
     */
    static update = async ({ body, user }, response) => {

        console.log('body update', body);
        Prospectos.findOne({ _id: body.id })
            .then(async prospecto => {

                let update_message = [];

                if (body.presupuesto !== undefined
                    || body.contacto !== undefined
                    || body.interes !== undefined
                    || body.contesto !== undefined
                    || body.visitas !== undefined
                    || body.apartado !== undefined

                ) {

                    if (body.contesto) {
                        let contesto = {
                            email: false,
                            telefono: false,
                            whatsapp: false
                        }
                        contesto.whatsapp = body?.contesto?.includes('whatsapp');
                        contesto.telefono = body?.contesto?.includes('telefono');
                        contesto.email = body?.contesto?.includes('email');



                        if (contesto.whatsapp != prospecto.contesto.whatsapp) {
                            update_message.push(
                                await ProspectosActualizaciones.create({
                                    usuario: user._id,
                                    prospecto_id: prospecto._id,
                                    entrada: `El prospecto ${(contesto.whatsapp == false ? `no` : ``)} contesto whatsApp.`,
                                    automatico: true
                                })

                            );
                        }
                        if (contesto.telefono != prospecto.contesto.telefono) {
                            update_message.push(
                                await ProspectosActualizaciones.create({
                                    usuario: user._id,
                                    prospecto_id: prospecto._id,
                                    entrada: `El prospecto ${(contesto.telefono == false ? `no` : ``)} contesto el teléfono.`,
                                    automatico: true
                                })

                            );
                        }
                        if (contesto.email != prospecto.contesto.email) {
                            update_message.push(
                                await ProspectosActualizaciones.create({
                                    usuario: user._id,
                                    prospecto_id: prospecto._id,
                                    entrada: `El prospecto ${(contesto.email == false ? `no` : ``)} contesto el email.`,
                                    automatico: true
                                })

                            );
                        }
                        prospecto.contesto = contesto;


                    }

                    if (body.contacto) {
                        let contacto = {
                            email: false,
                            telefono: false,
                            whatsapp: false
                        }
                        contacto.whatsapp = body?.contacto?.includes('whatsapp');
                        contacto.telefono = body?.contacto?.includes('telefono');
                        contacto.email = body?.contacto?.includes('email');

                        if (contacto.whatsapp != prospecto.contacto.whatsapp) {
                            update_message.push(
                                await ProspectosActualizaciones.create({
                                    usuario: user._id,
                                    prospecto_id: prospecto._id,
                                    entrada: `${(contacto.whatsapp == false ? `No` : ``)} se contacto al prospecto por whatsApp.`,
                                    automatico: true
                                })

                            );
                        }

                        if (contacto.telefono != prospecto.contacto.telefono) {
                            update_message.push(
                                await ProspectosActualizaciones.create({
                                    usuario: user._id,
                                    prospecto_id: prospecto._id,
                                    entrada: `${(contacto.telefono == false ? `No` : ``)} se contacto al prospecto por teléfono.`,
                                    automatico: true
                                })

                            );
                        }

                        if (contacto.email != prospecto.contacto.email) {
                            update_message.push(
                                await ProspectosActualizaciones.create({
                                    usuario: user._id,
                                    prospecto_id: prospecto._id,
                                    entrada: `${(contacto.email == false ? `No` : ``)} se contacto al prospecto por email.`,
                                    automatico: true
                                })

                            );
                        }

                        prospecto.contacto = contacto;

                    }

                    if (body.presupuesto) {
                        update_message.push(
                            await ProspectosActualizaciones.create({
                                usuario: user._id,
                                prospecto_id: prospecto._id,
                                entrada: `Se ha actualizado el presupuesto a $ ${body.presupuesto} MXN.`,
                                automatico: true
                            })

                        );
                        prospecto.presupuesto = body.presupuesto;

                    }

                    if (body.apartado !== undefined && body.apartado !== prospecto.apartado) {
                        update_message.push(await ProspectosActualizaciones.create({
                            usuario: user._id,
                            prospecto_id: prospecto._id,
                            entrada: `${(body.apartado == false ? `No se` : `Se`)} ha apartado el prospecto.`,
                            automatico: true
                        }));
                        prospecto.apartado = body.apartado;
                    }
                    let interes = body.interes !== undefined ? body.interes : prospecto.interes;
                    let visitas = body.visitas !== undefined ? body.visitas : prospecto.visitas;
                    let apartado = body.apartado !== undefined ? body.apartado : prospecto.apartado;


                    if (body.interes) {
                        update_message.push(
                            await ProspectosActualizaciones.create({
                                usuario: user._id,
                                prospecto_id: prospecto._id,
                                entrada: `Se ha actualizado el interes del prospecto a $ ${body.interes}.`,
                                automatico: true
                            })

                        );
                    }


                    let probabilidad = await prospecto.ScoreLead(prospecto.contacto, prospecto.contesto, interes, apartado, visitas, prospecto.presupuesto)

                    prospecto.probabilidad = probabilidad


                    update_message.push(
                        await ProspectosActualizaciones.create({
                            usuario: user._id,
                            prospecto_id: prospecto._id,
                            entrada: `Se ha actualizado la probabilidad a  ${prospecto.probabilidad} %.`,
                            automatico: true
                        })

                    );


                    if (body.visitas) {
                        update_message.push(await ProspectosActualizaciones.create({
                            usuario: user._id,
                            prospecto_id: prospecto._id,
                            entrada: `Se ha actualizado el número de visitas de ${prospecto.visitas} a ${body.visitas}.`,
                            automatico: true
                        }))
                    }

                    prospecto.visitas = visitas;
                    prospecto.interes = interes;


                }

                if (body.nombre !== undefined && body.nombre !== prospecto.nombre) {
                    update_message.push(await ProspectosActualizaciones.create({
                        usuario: user._id,
                        prospecto_id: prospecto._id,
                        entrada: `Se ha actualizado el nombre de ${prospecto.nombre} a ${body.nombre}.`,
                        automatico: true
                    }))
                    prospecto.nombre = body.nombre;

                }

                if (body.telefono !== undefined && body.telefono !== prospecto.telefono) {
                    update_message.push(await ProspectosActualizaciones.create({
                        usuario: user._id,
                        prospecto_id: prospecto._id,
                        entrada: `Se ha actualizado el teléfono de ${((prospecto.telefono === undefined) ? "N/A" : prospecto.telefono)} a ${body.telefono}.`,
                        automatico: true
                    }));
                    prospecto.telefono = body.telefono;
                }

                if (body.fuente !== undefined && body.fuente !== prospecto.fuente) {
                    let fuentes = {
                        1: 'Humanistics',
                        2: 'Facebook',
                        3: 'Instagram',
                        4: 'Formulario',
                        5: 'Call Center',
                        6: 'Guardia',
                        7: 'Referido'
                    }
                    update_message.push(await ProspectosActualizaciones.create({
                        usuario: user._id,
                        prospecto_id: prospecto._id,
                        entrada: `Se ha actualizado la fuente de ${fuentes[prospecto.fuente]} a ${fuentes[body.fuente]}.`,
                        automatico: true
                    }));
                    prospecto.fuente = body.fuente;
                }

                if (body.fecha !== undefined && body.fecha !== prospecto.fecha) {
                    update_message.push(await ProspectosActualizaciones.create({
                        usuario: user._id,
                        prospecto_id: prospecto._id,
                        entrada: `Se ha actualizado la fecha de ${moment(prospecto.fecha).format('DD-MM-YY')} a ${moment(body.fecha).format('DD-MM-YY')}.`,
                        automatico: true
                    }))
                    prospecto.fecha = body.fecha;
                }

                if (body.email !== undefined && body.email !== prospecto.email) {
                    update_message.push(await ProspectosActualizaciones.create({
                        usuario: user._id,
                        prospecto_id: prospecto._id,
                        entrada: `Se ha actualizado el email de  ${((prospecto.email === undefined) ? "N/A" : prospecto.email)} a ${body.email}.`,
                        automatico: true
                    }))

                    prospecto.email = body.email;
                }

                //Al cambiar de proyecto, tambien se necesita actualizar el estatus a uno nuevo correspondiente
                //al proyecto nuevo
                if (body.proyecto_id !== undefined && body.proyecto_id !== prospecto?.proyecto_id) {
                    let _ant = "", _act = "";
                    // prospecto.proyecto_id ? (
                    let proyecto_ant = await Proyectos.findOne({ _id: prospecto.proyecto_id })
                    let proyecto_act = await Proyectos.findOne({ _id: body.proyecto_id })

                    if (proyecto_ant == null)
                        proyecto_ant = "N/A"

                    if (proyecto_act == null)
                        proyecto_act = "N/A"


                    if (proyecto_ant !== "N/A") _ant = "({" + proyecto_ant._id + "}{" + proyecto_ant.nombre + "}{" + proyecto_ant.color + "})"
                    else _ant = proyecto_ant;
                    if (proyecto_act !== "N/A") _act = "({" + proyecto_act._id + "}{" + proyecto_act.nombre + "}{" + proyecto_act.color + "})"
                    else _act = proyecto_act;

                    update_message.push(await ProspectosActualizaciones.create({
                        usuario: user._id,
                        prospecto_id: prospecto._id,
                        entrada: `Se ha actualizado el proyecto de ${_ant} a ${_act}.`,
                        automatico: true
                    }));
                    prospecto.proyecto_id = body.proyecto_id;


                    //busco el estatus nuevo a asignar
                    //busco el estatus nuevo a asignar
                    let [estatus_inicio] = await Estatuses.aggregate([
                        {
                            $match: {
                                'proyecto_id': new ObjectId(prospecto.proyecto_id)
                            }
                        }, {

                            $addFields: {
                                tipo: {
                                    $switch: {
                                        branches: [
                                            { case: { $eq: ["$tipo", 0] }, then: 1 },
                                            { case: { $eq: ["$tipo", 1] }, then: 0 },
                                        ],
                                        default: "$tipo",
                                    }
                                }
                            }
                        }])


                    if (!estatus_inicio) response.status(400).json("No se encontro un estatus para asignar el prospecto al proyecto seleccionado")


                    body.estatus_id = estatus_inicio._id
                    console.log('se actualizo el proyecto', prospecto.proyecto_id, ' con el estatus', estatus_inicio.nombre);
                    console.log('actualizo body estatus_id', body.estatus_id)
                }

                if (body.estatus_id !== undefined && body.estatus_id.toString() !== prospecto.estatus_id?.toString()) {

                    let _ant = "", _act = "";
                    let estatus_ant = prospecto.estatus_id ? (await Estatus.findOne({ _id: prospecto.estatus_id })) : 'N/A'
                    let estatus_act = body.estatus_id ? (await Estatus.findOne({ _id: new ObjectId(body.estatus_id) })) : 'N/A'

                    if (estatus_ant !== "N/A") _ant = "({" + estatus_ant._id + "}{" + estatus_ant.nombre + "}{" + estatus_ant.color + "})"
                    else _ant = estatus_ant;
                    if (estatus_act !== "N/A") _act = "({" + estatus_act._id + "}{" + estatus_act.nombre + "}{" + estatus_act.color + "})"
                    else _act = estatus_act;


                    update_message.push(await ProspectosActualizaciones.create({
                        usuario: user._id,
                        prospecto_id: prospecto._id,
                        entrada: `Se ha actualizado el estatus de ${_ant} a ${_act}.`,
                        automatico: true
                    }))

                    prospecto.estatus_id = body.estatus_id;
                    let proyecto = await Proyectos.findOne({ _id: prospecto.proyecto_id });
                    let estatus = await Estatuses.findOne({ _id: prospecto.estatus_id });
                    Array.isArray(prospecto.asignado_a) ? prospecto.asignado_a.forEach(async asesor => {

                        console.log('asesor',asesor)
                        let asignado_a = await Usuarios.findOne({ _id: asesor._id });
                        if (asignado_a) {
                            let mail = new Mail({
                                subject: 'Estatus actualizado',
                                template: 'cambio_prospecto',
                                values: {
                                    estatus: estatus.nombre,
                                    color_estatus: estatus.color,
                                    proyecto: proyecto.nombre,
                                    usuario: asignado_a.nombre,
                                    color_proyecto: proyecto.color,
                                    logo_proyecto: proyecto.logo !== '' ? proyecto.logo : null,
                                    proyecto_inits: proyecto?.nombre.split(/\s/).reduce((response, word) => response += word.slice(0, 1), ''),
                                },
                                user: asignado_a
                            })
                            mail.send().then(() => console.log('enviado el cambio de estatus')).catch(error => console.log(error));

                        }
                    }) : null;


                }

                if (body.asignado_a !== undefined && body.asignado_a !== prospecto.usuario_id) {

                    let asignado_de = await Usuarios.find({ _id: { $in: prospecto.asignado_a } }).select('nombre')

                    let estatus = await Estatus.findOne({ _id: prospecto.estatus_id });
                    let proyecto = await Proyectos.findOne({ _id: prospecto.proyecto_id });
                    let asesor = await Usuarios.findOne({ _id: body.asignado_a })

                    prospecto.usuario_id = user._id;
                    if (Array.isArray(prospecto.asignado_a))
                        prospecto.asignado_a.push(body.asignado_a);

                    else {
                        prospecto.asignado_a = [prospecto.asignado_a]
                        prospecto.asignado_a.push(body.asignado_a);
                    }
                    let _asignado_a = await Usuarios.find({ _id: { $in: prospecto.asignado_a } }).select('nombre')

                    update_message.push(await ProspectosActualizaciones.create({
                        usuario: user._id,
                        prospecto_id: prospecto._id,
                        entrada: `Se ha actualizado los usuarios asignados de ${asignado_de.map(asesor => asesor.nombre + " ")} a ${_asignado_a.map(asesor => asesor.nombre + " ")} .`,
                        automatico: true
                    }));

                    let mail = new Mail({
                        subject: 'Nuevo Prospecto Asignado',
                        template: 'nuevo_prospecto',
                        values: {
                            usuario: asesor?.nombre,
                            color_estatus: estatus.color,
                            estatus: estatus.nombre,
                            proyecto: proyecto?.nombre,
                            color_proyecto: proyecto?.color,
                            logo_proyecto: proyecto?.logo ? proyecto.logo.file : null,
                            proyecto_inits: proyecto?.nombre.split(/\s/).reduce((response, word) => response += word.slice(0, 1), ''),
                        },
                        user: asesor
                    })

                    mail.send().then(() => console.log('enviado')).catch(error => console.log(error));
                }

                //si se desasigno un asesor 
                if (body.desasignado_a !== undefined) {

                    let asignado_de = await Usuarios.findOne({ _id: new ObjectId(body.desasignado_a) }).select('-password')

                    let _index = prospecto.asignado_a.findIndex(a => a == asignado_de._id)
                    prospecto.asignado_a.splice(_index, 1);

                    update_message.push(await ProspectosActualizaciones.create({
                        usuario: user._id,
                        prospecto_id: prospecto._id,
                        entrada: `Se ha quitado usuario asignado ${asignado_de?.nombre}.`,
                        automatico: true
                    }));

                }

                if (body.descripcion !== undefined && body.descripcion !== prospecto.descripcion) {
                    update_message.push(await ProspectosActualizaciones.create({
                        usuario: user._id,
                        prospecto_id: prospecto._id,
                        entrada: `Se ha actualizado la descripción de ${((prospecto.descripcion === undefined) ? "N/A" : prospecto.descripcion)} a ${body.descripcion}.`,
                        automatico: true
                    }));
                    prospecto.descripcion = body.descripcion;
                }

                if (body.fb_id_messenger !== undefined && body.fb_id_messenger !== prospecto.fb_id_messenger)
                    prospecto.fb_id_messenger = body.fb_id_messenger;


                prospecto.save()
                    .then(async prospecto => {
                        let prospectoA = await Prospectos.findOne({ _id: prospecto._id })
                            .populate('asignado_a')
                            .populate('proyecto_id')
                            .populate('estatus_id')
                            .lean()

                        await Bitacora.create({
                            accion: 'Update',
                            usuario: user?._id,
                            objecto: prospecto._id,
                            coleccion: 'prospectos',
                            descripcion: `${user?.nombre ?? ''} actualizó al prospecto ${prospecto?.nombre}`
                        })

                        response.status(200).json({
                            data: prospectoA,
                        })
                    })
                    .catch(error => {
                        console.log('error', error)
                        response.status(400).json(error)
                    })

            })
            .catch(error => {
                console.log('error', error)
                response.status(400).json(error)
            }
            );
    };

    /**
     * @static
     * @memberof ProspectosController
     *
     * @method update
     * @description Actualiza una prospecto.
     *
     * @request Peticion enviada al servidor desde el front
     * @response Respuesta desde el servidor al front
     */
    static ordenar = async ({ body }, response) => {

        Prospectos.findOne({ _id: body.id })
            .then(async prospecto => {

                let prioridad_actual = prospecto.prioridad;

                if (body.prioridad !== undefined) {
                    prospecto.prioridad = body.prioridad;
                }


                prospecto.save()
                    .then(async prospecto => {

                        response.status(200).json(prospecto)
                    })
                    .catch(error => {
                        console.log('error', error)
                        response.status(400).json(error)
                    })

            })
            .catch(error => {
                console.log('error', error)
                response.status(400).json({
                    success: false,
                    // error: MongooseValidationErrorHandler(error, { humanize: true, capitalize: true }),
                })
            }
            );
    }

    /**
     * @static
     * @memberof ProspectosController
     *
     * @method delete
     * @description Elimina un prospecto.
     *
     */
    static delete = async (request, response) => {
        let body = request.body
        let user = request.user
        if (body.prospectos) {
            try {
                await Prospectos.deleteMany({ _id: { $in: body.prospectos } })

                await Bitacora.create({
                    accion: 'Delete',
                    usuario: user?._id,
                    coleccion: 'prospectos',
                    descripcion: `${user?.nombre ?? ''} eliminó a ${body.prospectos?.length} prospecto(s)`
                })

                return response.status(200).json({
                    success: true,
                    message: 'Proyectos eliminados'
                })
            } catch (e) {
                console.log(e)
                return response.status(400).json({
                    success: false,
                    message: 'Error al eliminar'
                })
            }

        } else {
            Prospectos.findOneAndDelete({ _id: request.body.id })
                .then(async prospecto => {
                    await Bitacora.create({
                        accion: 'Delete',
                        usuario: user?._id,
                        objecto: prospecto._id,
                        coleccion: 'prospectos',
                        descripcion: `${user?.nombre ?? ''} creó al prospecto ${prospecto?.nombre}`
                    })
                    return response.status(200).json({
                        success: true,
                        message: "Se ha eliminado el prospecto."
                    })
                })
                .catch(error =>
                    response.status(400).json({
                        success: false,
                        error: error
                        // error: MongooseValidationErrorHandler(error, { humanize: true, capitalize: true }),
                    })
                );
        }
    };

    /**
     * @static
     * @memberof ProspectosController
     *
     * @method get
     * @description Obtiene una prospecto
     *
     * @request Informacion de la solicitud
     * @response Respuesta desde el servidor al front
     */
    static get = async ({ query }, response) => {


        console.log('get prospecto', query)
        Prospectos.findOne({ _id: query.id })
            .populate('estatus_id')
            .populate('asignado_a')
            .populate('usuario_id')
            .populate('proyecto_id')
            .populate('red_social_id')
            .then(prospecto => {
                return response.status(200).send(prospecto)
            })
            .catch(error => {
                console.log(error)
                return response.status(400).send({
                    success: false,
                    error: error
                })
            })
    };


    /**
     *
     *
     * @static
     * @memberof ProspectosController
     */
    static getLastCita = async ({ query, params }, response) => {

        Prospectos.findOne({ _id: params.prospecto_id })
            .then(async prospecto => {
                let data = await Citas.getLastByProspecto(prospecto._id)
                return response.status(200).send(data)

            })
            .catch(error => {
                console.log(error)
                return response.status(400).send(error)
            })
    };

    /**
     * @static
     * @memberof ProspectosController
     *
     * @function list
     * @description Obtiene el paginado de prospectos.
     * */
    static list = async ({ query, user }, response) => {

        console.log('query', query)
        const { filters, estatus_id, proyecto_id, search, asesor_id, visita, probabilidad, fecha } = query

        let pipeline = []

        if (user?.rol_id?.tipo === 2 && !user.proyectos_all) {
            pipeline.push({
                $match: {
                    proyecto_id: { $in: user.proyectos_permisos.map(pp => new ObjectId(pp)) }
                }
            })
        }

        if (user?.rol_id?.tipo === 2) {
            pipeline.push({
                $match: {
                    asignado_a: new ObjectId(user._id)
                }
            })
        }


        if (filters) pipeline.push(...await Prospectos.getProspectosPipeline(filters))

        if (search) {
            // searchList.push('search')
            let buscar = search
                .replace(/[AÀÁÂÃÄÅaàáâãäå]/g, '[AÀÁÂÃÄÅaàáâãäå]')
                .replace(/[EÈÉÊËeèéêë]/g, '[EÈÉÊËeèéêë]')
                .replace(/[IÌÍÎÏiìíîï]/g, '[IÌÍÎÏiìíîï]')
                .replace(/[OÒÓÔÕÖoòóôõö]/g, '[OÒÓÔÕÖoòóôõö]')
                .replace(/[UÙÚÛÜuùúûü]/g, '[UÙÚÛÜuùúûü]')
                .replace(/[CÇcç]/g, '[CÇcç]')
                .replace(/[nNñÑ]/g, '[nNñÑ]')

            pipeline.push({
                $match: {
                    $or: [
                        { nombre: new RegExp(buscar, 'i') },
                        { email: new RegExp(buscar, 'i') },
                        { telefono: new RegExp(buscar, 'i') }
                    ]
                }
            })

        }


        if (estatus_id) {
            pipeline.push({
                $match: {
                    estatus_id: (Array.isArray(estatus_id)) ? { $in: estatus_id.map(estatus => new ObjectId(estatus)) } : new ObjectId(estatus_id)
                }
            })
        }
        if (proyecto_id) {
            pipeline.push({
                $match: {
                    proyecto_id: (Array.isArray(proyecto_id)) ? { $in: proyecto_id.map(proyecto => new ObjectId(proyecto)) } : new ObjectId(proyecto_id)
                }
            })
        }

        if (asesor_id) {
            pipeline.push({
                $match: {
                    asignado_a: new ObjectId(asesor_id)
                }
            })
        }


        if (probabilidad != null) {
            pipeline.push({
                $sort: {
                    probabilidad: parseInt(probabilidad)
                }
            })
        }
        else {
            pipeline.push({
                $sort: {
                    probabilidad: -1
                }
            })
        }


        if (fecha != null) {
            pipeline.push({
                $sort: {
                    fecha: parseInt(fecha)
                }
            })
        }

        pipeline.push(
            {
                '$lookup': {
                    'from': 'usuarios',
                    'localField': 'asignado_a',
                    'foreignField': '_id',
                    'as': 'asignado_a'
                }
            }, {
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
        }, {
            $lookup: {
                from: "citas",
                let: {
                    id: "$_id",
                },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    {
                                        $eq: ["$prospecto_id", "$$id"],
                                    },
                                    {
                                        $ne: ["$estatus", 0],
                                    },
                                ],
                            },
                        },
                    },
                    {
                        $sort: {
                            fecha: -1,
                        },
                    },
                    {
                        $limit: 1,
                    },
                ],
                as: "ultima_cita",
            },
        }, {
            '$lookup': {
                'from': 'proyectos',
                'localField': 'proyecto_id',
                'foreignField': '_id',
                'as': 'proyecto_id'
            }
        }, {
            '$addFields': {
                'proyecto_id': {
                    '$arrayElemAt': [
                        '$proyecto_id', 0
                    ]
                },
                ultima_cita: {
                    $first: "$ultima_cita",
                }
            }
        }
        )

        if (visita) {
            pipeline.push({
                $match: {
                    'ultima_cita.estatus': Number(visita)
                }
            })
        }
      //  console.log(require('util').inspect(pipeline, { showHidden: false, depth: null, colors: true }))

        response.status(200).send(
            await Prospectos.aggregatePaginate(Prospectos.aggregate(pipeline), {
                page: (query.page) ? query.page : 1,
                limit: (query.limit) ? Math.abs(parseInt(query.limit)) : 10,
            })
        )
    }

    static updateMany = async ({ body, user }, response) => {

        console.log('updateMany', body)

        let estatus = await Estatus.findOne({ _id: body.estatus_id })
        let query = {}
        try {

            if (body.estatus_id) {
                await Prospectos.updateMany(
                    { _id: { $in: body.prospectos.map(i => new ObjectId(i)) } },
                    {
                        $set: { estatus_id: body.estatus_id },
                        $push: {
                            actividad: {
                                entrada: `Se ha actualizado el estatus a ${estatus.nombre}.`,
                                usuario: user._id,
                                timestamp: new Date(),
                            }
                        }
                    }
                ).then((result, l) => console.log(result, l)).catch(error => console.log(error));
            }

            if (body.asesor_id) {


                body.prospectos.forEach(async prospecto => {

                    const old_prospecto = await Prospectos.findOne({ _id: new ObjectId(prospecto) })
                    const old_asesores = await Usuarios.find({ _id: { $in: old_prospecto.asignado_a } }).select('nombre')

                    await Prospectos.updateOne(
                        { _id: prospecto },
                        { $set: { asignado_a: body.asesor_id } })
                        .then(async resultado => {
                            let nuevos_asesores = await Usuarios.find({ _id: { $in: resultado.asignado_a } }).select('nombre')
                            await ProspectosActualizaciones.create({
                                usuario: user._id,
                                prospecto_id: prospecto,
                                entrada: `Se han actualizado los usuarios asignados de ${old_asesores.length > 0 ? old_asesores.map(asesor => asesor.nombre + " ") : 'N/A'} a ${nuevos_asesores.map(asesor => asesor.nombre + " ")}.`,
                                automatico: true
                            })
                        })
                        .catch(error => {
                            console.error(error);
                        })


                });

            }

            return response.status(200).json({
                success: true,
                message: 'Prospectos actualizados',
                data: await Prospectos.aggregate(
                    [
                        {
                            '$match': {
                                '_id': { '$in': body.prospectos.map(i => new ObjectId(i)) }
                            }
                        },
                        {
                            '$lookup': {
                                'from': 'proyectos',
                                'localField': 'proyecto_id',
                                'foreignField': '_id',
                                'as': 'proyectos'
                            }
                        },
                        {
                            '$lookup': {
                                'from': 'usuarios',
                                'localField': 'asignado_a',
                                'foreignField': '_id',
                                'as': 'asignado_a'
                            }
                        },
                        {
                            '$addFields': {
                                'proyectos': { '$arrayElemAt': ["$proyectos", 0] },
                            }
                        },
                        {
                            '$addFields': {
                                'asesores': "$asignado_a",
                                'proyecto': "$proyectos",
                            }
                        }
                    ]
                )
            })

        } catch (e) {
            console.log(e)
            return response.status(400).json({
                success: false,
                message: 'Error al actualizar'
            })
        }
    }

    static csv = async (request, response) => {
        const body = request.body;
        let prospectos = ProspectosController.getQueryList(request);


        prospectos.push({
            $project: {
                nombre: '$nombre',
                email: '$email',
                telefono: '$telefono',
                asesor: '$asesor.nombre',
                fecha: '$createdAt',
            }
        });
        prospectos = await Prospectos.aggregate(prospectos);

        csv.stringify([
            { a: '1', b: '2' },
            { a: '2', b: '5' },
            { a: '3', b: '6' },
        ], {
            columns: ['a', 'b']
        }, function (err, data) {

        })



        csv.stringify(prospectos, {
            columns: [
                { key: '_id' },
                { key: 'nombre' },
                { key: 'email' },
                { key: 'telefono' },
                { key: 'asesor' },
                { key: 'fecha' },
            ]
        }, function (err, data) {

            return response.status(200).json({
                success: true,
                message: "Prospectos asignados del usuario.",
                data: prospectos
            });

        })


    };

    static contactForm = async ({ body }, response) => {

        let hora = body.hora.split(":")

        let proyecto = await Proyectos.findOne({ _id: body.proyecto_id })

        if (!proyecto) {
            return response.status(404).json({
                success: false,
                message: 'Proyecto no encontrado.',

            })
        }

        let estatus = await Estatus.findOne({ proyectos_id: proyecto._id, tipo: 1 }).sort({ ponderacion: 1 })
        let prospecto = new Prospectos(body);

        let actividad = [{
            entrada: "Se ha creado el prospecto mediante Formulario de Contacto",
        },
        {
            entrada: "El prospecto solicito la fecha " + moment(prospecto.fecha_solicitada).add(1, 'days').format('DD/MM/YYYY') + " a la hora " + prospecto.hora_solicitada
        },
        ...(body.notas ? [{ entrada: "El prospecto dejó la siguiente nota: " + body.notas }] : [])
        ];


        prospecto.fuente = 4
        prospecto.estatus_id = estatus?._id;
        prospecto.usuario_id = proyecto.usuario_id
        prospecto.proyecto_id = proyecto._id
        prospecto.save()
            .then(async prospecto => {
                console.log('prospecto proyecto', prospecto)

                actividad.forEach(async act => {
                    await ProspectosActualizaciones.create({
                        usuario: user._id,
                        prospecto_id: prospecto._id,
                        entrada: act.entrada,
                        automatico: true
                    })
                })

                if (proyecto.correo_notificaciones) {
                    let fechacorreo = moment(body.dia).set({ hour: hora[0], minute: hora[1] })
                    fechacorreo.locale('es-mx')
                    console.log('enviando correo de notificacion', proyecto.correo_notificaciones)
                    let mailNofif = new Mail({
                        subject: 'Nofiticacion de contacto' + '!',
                        template: 'nuevo_prospecto_form',
                        values: {
                            proyecto: proyecto.nombre,
                            logo_proyecto: proyecto.logo,
                            proyecto_inits: proyecto?.nombre.split(/\s/).reduce((res, word) => res += word.slice(0, 1), ''),
                            color_proyecto: (proyecto.color) ? proyecto.color : '#dadada',
                            estatus: estatus.nombre,
                            color_estatus: estatus.color,
                            prospecto_nombre: prospecto.nombre,
                            prospecto_telefono: prospecto.telefono,
                            prospecto_correo: prospecto.email,
                            notas: body.notas,
                            fecha: fechacorreo.format('LLLL'),
                        },
                        user: { email: proyecto.correo_notificaciones }
                    })

                    mailNofif.send(e => console.log('correo enviandose...', e))
                        .then(e => {
                            console.log("Se mandó correo");

                        })
                        .catch(e => {
                            console.log("No se mandó correo");
                        })
                }

                await Citas.create({
                    prospecto_id: prospecto._id,
                    proyecto_id: proyecto._id,
                    asesor_id: prospecto.usuario_id,
                    fecha: moment(body.dia).set({ hour: hora[0], minute: hora[1] }).toDate(),
                    duracion: 1,
                    descripcion: body.notas
                })
                // //Se envia correo de bienvenida
                let mail = new Mail({
                    subject: '¡Gracias por contactarnos ' + prospecto.nombre + '!',
                    template: 'emailContact',
                    values: {
                        nombre: prospecto.nombre,
                    },
                    user: prospecto
                })

                mail.send(e => console.log(e))
                    .then(e => {
                        console.log("Se mandó correo");
                    })
                    .catch(e => {
                        console.log("No se mandó correo", e);
                    })

                return response.status(200).json({
                    success: true,
                    message: 'Prospecto creado.',
                })
            })
            .catch(error => {
                console.log('error', error)
                response.status(400).json({
                    success: false,
                    error: ErrorHandler(error, { capitalize: true, humanize: true }),
                })
            })


    }


    /**
     *
     *
     * @static
     * @memberof ProspectosController
     * @description Para subir archivos del chat a cada prospecto
     */
    static files = async ({ body, files }, response) => {

        console.log("Se suben archivos")
        console.log(body)
        console.log(files)

        console.log(require('util').inspect(body, {showHidden: false, depth: null, colors: true}))


        let file = files?.file;
        let prospecto_id = body.prospecto_id;
        const storage = StorageLocations.Prospectos.Chat + "/" + prospecto_id

        //validacion
        if (file == undefined) return response.status(400).send({ message: "No es posible subir el archivo." })

        //obtner y cambiar el nombre de la imagen
        let fileSplit = file.name.split(".");
        let fileName = Math.random().toString(36).substring(2, 15) + "." + fileSplit[fileSplit.length - 1];

        //crear la carpeta storage si no existe
        if (!fs.existsSync(storage)) {
            fs.mkdirSync(storage, { recursive: true })
        }

        let path = storage

        let new_file = await File.add(file, {
            path: path,
            uid: prospecto_id,
        })


        console.log('new_file', new_file)

        return response.status(200).send(new_file)

    }

    /**
    *
    *
    * @static
    * @memberof ProspectosController
    * @description Para obtener el archivo del chat a cada prospecto
    */
    static getFile = async (request, response) => {
        let filename = request.params.filename;
        let prospecto_id = request.params.prospecto_id;


        if (filename == undefined)
            return response.status(404);

        filename = `./storage/prospectos/chat/${prospecto_id}/${filename}`;

        if (fs.existsSync(filename)) {
            fs.readFile(filename, function (err, data) {
                if (err) {
                    return response.status(404).end("File not found.");
                }
                return response
                    .header("Content-Type", mime.getType(filename))
                    .status(200)
                    .end(data);

            });

        } else {
            return response
                .status(403)
                .end("Forbidden.");
        }
    };

}

module.exports = ProspectosController;
