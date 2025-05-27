
const mongoose = require('mongoose');
const Prospectos = require('../../models/prospectos')
const Proyectos = require('../../models/proyectos')
const ProspectosActualizaciones = require('../../models/prospecto_actualizaciones')
const Estatuses = require('../../models/estatus')
const RedesSociales = require('../../models/redes_sociales')
const MessagesMB = require('../Messages/MessagesController')
const { ObjectId } = mongoose.Types;
const { Automatizacion, EventosList } = require('../../app/Automatizaciones');

const TIPO_MB = {
    WHATSAPP: 'whatsapp',
    MESSENGER: 'messenger',
    INSTAGRAM: 'instagram'
}
/*
 * @class MensajesController
 * @description Realiza la conexion para el envio  y recepcion de mensajes con el API de messagebird
 */
class MensajesHTTPController {


    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * @description Inicia una conversacion con el chat 
     * 
     * @doc https://developers.messagebird.com/api/conversations/#start-conversation
     * 
     */
    static startConversation = async ({ body }, res) => {

        console.log('start=>', body)
        let prospecto = await Prospectos.findOne({ _id: body.prospecto_id })
        let proyecto = await Proyectos.findOne({ _id: prospecto.proyecto_id })

        let str = prospecto.telefono.replace(/\s/g, "");
        let telefono = str;

        let params;
        let conversacion_id;

        if (TIPO_MB.MESSENGER == body.tipo_chat) {

            if (!proyecto.channel_id) return response.status(400).json("No esta asignado el canal de mensajes en el proyecto. Comuniquese con un administrador.")
            let red_social = await RedesSociales.findOne({ proyecto_id: proyecto._id })
            params = {
                "platform": "facebook",
                "to": prospecto.messenger_id,//prospecto
                "from": "109513984242847",//red_social.id,proyecto red social ID //sauvage
                'type': 'text',
                'content': {
                    'text': body.text
                },
                "channelId": proyecto.channel_id,
            }
        }

        if (TIPO_MB.WHATSAPP == body.tipo_chat) {
            params = {
                "to": telefono,
                "channelId": "18e38a4c-ba10-4cfe-878d-bc73d0beb535",
                "type": "hsm",
                "content": {
                    "hsm": {
                        "language": {
                            'policy': 'deterministic',
                            "code": 'es_MX'
                        },
                        "namespace": 'e9730c3b_c9df_4583_b62f_35d662aeea86',
                        "templateName": 'etoile'
                    }
                }
            }
        }
        if (body.plantilla_id)
            params.content = {
                "hsm": {
                    "language": {
                        'policy': 'deterministic',
                        "code": body.template.language
                    },
                    "namespace": body.template.namespace,
                    "templateName": body.template.name
                }
            };

        //si no existe, creo la conversacion y me traigo los mensajes
        if (!body.id) {

            console.log('inicio nueva conversacion mb.....', params)
            try {
                let init_data = await MessagesMB.start(params)
                console.log('init data', init_data)
                if ((init_data.status >= 200 && init_data.status < 400) || init_data.status == 'active' || init_data.status == "accepted") {
                    console.log('guardando id...')
                    conversacion_id = init_data.id

                    if (TIPO_MB.WHATSAPP == body.tipo_chat) {
                        prospecto.whatsapp_id = init_data.id;
                        prospecto.contacto.whatsapp = true
                    }
                    if (TIPO_MB.MESSENGER == body.tipo_chat) {
                        prospecto.messenger_id = init_data.id;
                    }


                    prospecto.save()
                        .then(async p => {
                            console.log('buscando conversacion by id....')
                            await MessagesMB.getMessagesPerConversation(init_data.id, 1, 20)
                                .then(e => {
                                    console.log('enviando ...', e)
                                    if (e.status >= 400)
                                        return res.status(400).json(e.data);

                                    return res.status(200).json({ prospecto: p, data: e })
                                })
                                .catch(error => {
                                    return res.status(400).json(error);
                                })

                        })
                        .catch(e => res.status(400).json(e))
                }
                if (init_data.status >= 400) {
                    return res.status(400).json(init_data.data)
                }
            }
            catch (e) {
                console.log('error al iniciar', e)
                return res.status(400).json(e)
            }
        }

        //si existe solo me traigo los mensajes
        else {
            conversacion_id = body.id;
            await MessagesMB.getMessagesPerConversation(conversacion_id, 1, 20)
                .then(e => {
                    // console.log('enviando ...', e)
                    return res.status(200).json({ prospecto: prospecto, data: e });
                })
                .catch(error => res.status(400).json(error))

        }

    }
    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * @description Metodo para responder a una conversacion existente
     * 
     * @doc https://developers.messagebird.com/api/conversations/#reply-conversation
     */
    static replyConversation = async ({ body }, response) => {
        console.log('replyConversation', body);
        let params = {}

        if (TIPO_MB.MESSENGER == body.tipo_chat) {
            params = {
                'type': 'text',
                'platform': 'facebook',
                'content': {
                    'text': body.text
                }

            };
        }

        if (TIPO_MB.WHATSAPP == body.tipo_chat) {
            params = {
                'platform': 'whatsapp',
                'type': 'text',
                'content': {
                    'text': body.text
                }
            };
        }


        let response_data = await MessagesMB.reply(body.id_conversacion, params)
        console.log('response_data', response_data)
        return response.status(200).json(response_data);

    }

    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * @description Metodo para enviar un mensaje a una conversacion existente o no
     * 
     * @doc https://developers.messagebird.com/api/conversations/#send-message
     */
    static sendMessage = async ({ body }, res) => {


        console.log('body sendMessage', body)
        let prospecto = await Prospectos.findOne({ _id: new ObjectId(body.prospecto_id) })
        let proyecto = await Proyectos.findOne({ _id: prospecto.proyecto_id })
        let str = prospecto.telefono.replace(/\s/g, "");
        let telefono = str;

        let params = {};
        let conversacion_id;
        if (TIPO_MB.MESSENGER == body.tipo_chat) {
            params = {
                "platform": "facebook",
                "to": "6322852557791308",//prospecto
                "from": "109513984242847",//proyecto
                'type': 'text',
                'content': {
                    'text': body.text
                },
                "channelId": proyecto.channel_id,
            }
            conversacion_id = prospecto.messenger_id;

        }

        if (TIPO_MB.WHATSAPP == body.tipo_chat) {
            params = {
                'to': telefono,
                'from': '18e38a4c-ba10-4cfe-878d-bc73d0beb535',
                'channelId': '18e38a4c-ba10-4cfe-878d-bc73d0beb535',
                'type': 'hsm',
            }
            conversacion_id = prospecto.whatsapp_id;
        }
        if (body.plantilla_id)
            params.content = {
                "hsm": {
                    "language": {
                        'policy': 'deterministic',
                        "code": body.template.language
                    },
                    "namespace": body.template.namespace,
                    "templateName": body.template.name
                }
            };
        console.log('//////////', params)
        let init = await MessagesMB.send(params)
        console.log('-----------')
        console.log('SEND INIT', init)
        console.log('-----------')

        if (init.status == "accepted") {
            console.log('guardando id...')



            prospecto.save()
                .then(async p => {
                    console.log('sending list....', conversacion_id)
                    await MessagesMB.getMessagesPerConversation(conversacion_id, 1, 20)
                        .then(e => {
                            console.log('enviando ...', e)
                            if (e.status >= 400)
                                return res.status(400).json(e.data);

                            return res.status(200).json({ prospecto: p, data: e })
                        })
                        .catch(error => {
                            console.log('error ...', error)

                            return res.status(400).json(error.data);
                        })

                })
                .catch(e => {
                    console.log('ee', e);
                    res.status(400).json(e)
                })
        }
        else if (init.status >= 400) {
            return res.status(400).json(init.data)
        }
    }

    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * 
     * @doc https://developers.messagebird.com/api/conversations/#get-conversation
     */
    static getConversationMessages = async ({ query }, response) => {

        console.log('getConversationMessages====>', query);

        let limit = parseInt(query.limit);
        let page = parseInt(query.page);

        await MessagesMB.getMessagesPerConversation(query.id_conversacion, page, limit)
            .then(res => {
                console.log('enviando ...', res)
                return response.status(200).json(res);
            })
            .catch(error => {
                console.log('error=>', error.response)
                return response.status(400).json(error);
            })


    }

    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     */
    static conversationsWebhookAPI = async ({ body, app }, res) => {

        console.log('conversationsWebhookAPI', body)

        body = {
            contact: {
                attributes: {},
                createdDatetime: '2023-09-21T00:47:48Z',
                customDetails: {},
                displayName: '129395573590804',
                firstName: '',
                href: '',
                id: 'b08f8bad2e524eb7b0e80266c6470aac',
                lastName: '',
                msisdn: null,
                updatedDatetime: '2023-09-21T00:47:48Z'
            },
            conversation: {
                contactId: 'b08f8bad2e524eb7b0e80266c6470aac',
                createdDatetime: '2023-09-21T00:47:48.5466288Z',
                id: '8ab442d3791147bd868cb8ed9dafe882',
                lastReceivedDatetime: '2023-09-21T00:47:48.652916354Z',
                lastUsedChannelId: 'b1034ff79576488caa0a214ffdfc46ae',
                lastUsedPlatformId: 'facebook',
                status: 'active',
                updatedDatetime: null
            },
            message: {
                channelId: 'b1034ff79576488caa0a214ffdfc46ae',
                content: { text: 'invitado test' },
                conversationId: '8ab442d3791147bd868cb8ed9dafe882',
                createdDatetime: '2023-09-21T00:47:47.621Z',
                direction: 'received',
                from: '129395573590804',
                id: '0e9b240b37b947bcaa4b6a8dc7bdbd16',
                platform: 'facebook',
                status: 'received',
                to: '112480053569805',
                type: 'text',
                updatedDatetime: '2023-09-21T00:47:47.621Z'
            },
            type: 'message.created',
            workspaceId: 8551752
        }

        console.log('plataforma', body.message.platform)
        console.log('whats?', body.message.platform === 'whatsapp')
        console.log('fb?', body.message.platform === 'facebook')


        let prospecto, room;
        if (body.message.platform === 'whatsapp') {
            prospecto = await this.prospectoWhatsapp(body.conversation, body.contact, body.message)
            room = body.conversation.id
            console.log(' room ', prospecto.whatsapp_id)

        }

        if (body.message.platform === 'facebook') {
            prospecto = await this.ProspectoMessenger(body.conversation, body.contact, body.message)
            room = body.conversation.id
            console.log(' room ', prospecto.messenger_id)

        }

        /**despreciado */
        if (body.conversationMessagePlatform == 'facebook') {
            prospecto = await this.ProspectoMessengerAPIFB(body)
            room = body.conversationId;
            console.log(' room ', prospecto.messenger_id)
        }

        app.io.in(room).emit('/webhook', { sucess: true })

        return res.status(200).json({})
    }

    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * @description Crea un nuevo prospecto cuando llega un nuevo mensaje de WhatsApp
     */
    static prospectoWhatsapp = async (conversation, contact, message) => {
        let prospecto = await Prospectos.findOne({ whatsapp_id: conversation.id.toString() })

        console.log('prospecto en bd', prospecto?._id)
        //si no existe el prospecto lo creo
        if (!prospecto) {
            console.log('prospecto nuevo...')
            //manantial 64907da5c2d836c2d29d4b45
            //otro 6480d712a7d6e2ce38080b00
            let proyecto = await Proyectos.findOne({ _id: new ObjectId('64907da5c2d836c2d29d4b45') })
            let estatus = await Estatuses.findOne({ proyecto_id: proyecto._id, tipo: 1, orden: 0 })

            prospecto = await Prospectos.create({
                nombre: (contact.displayName != '') ? contact.displayName : message.from,
                telefono: message.from,
                fuente: 8,
                contacto: {
                    whatsapp: true
                },
                estatus_id: estatus?._id,
                proyecto_id: proyecto?._id,
                whatsapp_id: conversation.id
            });
            await ProspectosActualizaciones.create({
                prospecto_id: prospecto._id,
                entrada: "Se ha creado el prospecto mediante WhatsApp.",
                automatico: true
            })

            Automatizacion.create()
                .agregarEvento(EventosList.NuevoProspecto.Whatsapp)
                .agregarProspecto(prospecto)
                .exec()
                .then(e => {
                    console.log('ejecutado', e);
                })
                .catch(e => {
                    console.log('error', e);
                })
            console.log('se creo nuevo prospecto...')
        }

        else {
            prospecto.whatsapp_id = conversation.id;
            console.log('se actualizo prospecto...')

            await prospecto.save()
        }


        return prospecto;
    }

    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * @description Crea un nuevo prospecto cuando llega un nuevo mensaje de Messenger
     */
    static ProspectoMessenger = async (conversation, contact, message) => {
        let prospecto = await Prospectos.findOne({ messenger_id: conversation.id.toString() })

        console.log('prospecto en bd', prospecto?._id)
        //si no existe el prospecto lo creo
        if (!prospecto) {
            console.log('prospecto nuevo...')

            // busco el proyecto del canal que se recibio el mensaje
            let proyecto = await Proyectos.findOne({ channel_id: message.channelId.toString() })
            console.log('prospecto del proyecto=>', proyecto?.nombre)
            //si no se encuentra se asignaran al proyecto de manantial automaticamente
            if (!proyecto) {
                console.log('no se encontro proyecto, se asignara a default')
                proyecto = await Proyectos.findOne({ _id: new ObjectId('64907da5c2d836c2d29d4b45') })
            }

            let estatus = await Estatuses.findOne({ proyecto_id: proyecto._id, tipo: 1, orden: 0 })

            prospecto = await Prospectos.create({
                nombre: (contact.displayName != '') ? contact.displayName : message.from,
                // telefono: message.from,
                fuente: 2,
                estatus_id: estatus?._id,
                proyecto_id: proyecto?._id,
                messenger_id: conversation.id,
                fb_id_messenger: message.from
            });
            await ProspectosActualizaciones.create({
                prospecto_id: prospecto._id,
                entrada: "Se ha creado el prospecto mediante Messenger.",
                automatico: true
            })


            Automatizacion.create()
                .agregarEvento(EventosList.NuevoProspecto.Facebook)
                .agregarProspecto(prospecto)
                .exec()
                .then(e => {
                    console.log('ejecutado', e);
                })
                .catch(e => {
                    console.log('error', e);
                })
            console.log('se creo nuevo prospecto...')
        }

        else {
            prospecto.messenger_id = conversation.id;
            console.log('se actualizo prospecto...')
            await prospecto.save()
        }


        return prospecto;
    }

    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * @param {Object} body {
     * 'contact.displayName': '6677322812307310',
     * 'contact.email': '',
     * 'contact.firstName': '',
     * 'contact.href': 'https://contacts.messagebird.com/v2/contacts/562ceab15fba47c991650d6fa20ed067',
     * 'contact.id': '562ceab15fba47c991650d6fa20ed067',
     * 'contact.lastName': '',
     * 'contact.msisdn': '6677322812307310',
     * 'contact.phoneNumber': '6677322812307310',
     * contactPhoneNumber: '6677322812307310',
     * conversationContactId: '562ceab15fba47c991650d6fa20ed067',
     * conversationId: 'a9fb1ade091b4cffbeb6bc67da65a184',
     * conversationMessageId: 'a342fd1004c94734af2fe651c891f2c6',
     * conversationMessagePlatform: 'facebook',
     * }
     */
    static ProspectoMessengerAPIFB = async (body) => {
        let prospecto = await Prospectos.findOne({ messenger_id: body.conversationId.toString() })

        console.log('prospecto en bd', prospecto?._id)
        //si no existe el prospecto lo creo
        if (!prospecto) {
            console.log('prospecto nuevo...')
            //manantial 64907da5c2d836c2d29d4b45

            //otro 6480d712a7d6e2ce38080b00
            //channel_id d7a451652c3c4cee820456d1f4446bab
            let proyecto = await Proyectos.findOne({ channel_id: "d7a451652c3c4cee820456d1f4446bab" })

            //si no existe el proyecto, se asigna uno por defecto
            if (!proyecto)
                proyecto = await Proyectos.findOne({ _id: new ObjectId("64907da5c2d836c2d29d4b45") })

            console.log('asignado al proyecto=> ...', proyecto.nombre, proyecto._id)
            let estatus = await Estatuses.findOne({ proyecto_id: proyecto._id, tipo: 1, orden: 0 })
            console.log('con estatus ...', estatus.nombre, estatus._id)

            let nombre = "Prospecto Messenger";
            if (body['contact.displayName'] != '')
                nombre = body['contact.displayName']

            else if (body['contact.firstName'] != '')
                nombre = body['contact.firstName'] + " " + body["contact.lastName"];

            prospecto = await Prospectos.create({
                nombre: nombre,
                telefono: body.contactPhoneNumber,
                email: body["contact.email"],
                fuente: 2,
                estatus_id: estatus?._id,
                proyecto_id: proyecto?._id,
                messenger_id: body.conversationId,
                fb_messenger_id: body["contact.msisdn"] //id del perfil de fb
            });
            await ProspectosActualizaciones.create({
                prospecto_id: prospecto._id,
                entrada: "Se ha creado el prospecto mediante mensaje de Messenger.",
                automatico: true
            })
            console.log('se creo nuevo prospecto...')
        }

        else {
            prospecto.messenger_id = body.conversationId;
            await prospecto.save()
            console.log('se actualizo prospecto...')
        }

        return prospecto;
    }

    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * @description Añade una ruta para el webhook en MessageBird
     * 
     * 
     * @doc https://developers.messagebird.com/docs/conversations/handle-inbound-messages-curl/#webhooks
     */
    static Customwebhook = async (request, response) => {

        let params =
        {
            events: [
                'message.created',
                'message.updated'
            ],
            channelId: 'd7a451652c3c4cee820456d1f4446bab',
            url: 'https://ws.humanistics.mx/webhook',
            'settings': {
                'expected_http_code': '2xx',
                'headers': {
                    'from': 'messagebird'
                },
                'retry': 2,
                'timeout': 14
            }
        }

        MessagesMB.CreateWebhooks(params)
            .then(res => {
                console.log('WB OK', res.data)
                return response.status(200).json(res);

            })
            .catch(error => {
                console.log('error', error.response)
                return response.status(200).json('fail');

            })

    }

    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * @description Obtiene un listado de los webhooks creados
     */
    static GetAllWebhooks = async ({ query }, response) => {
        await MessagesMB.listWebhooks()
            .then(res => {
                console.log('WB OK', res)
                return response.status(200).json(res);

            })
            .catch(error => {
                console.log('error', error)
                return response.status(200).json(error);

            })
    }


    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * @description Actualiza un webhook para deshabilitarlo
     * 
     */
    static UpdateWebhooks = async ({ query }, response) => {

        let params = {
            status: 'disabled'
        }
        MessagesMB.UpdateWebhook(query.id, params)
            .then(res => {
                console.log('WB UPDATE OK', res.data)
                return response.status(200).json(res.data);

            })
            .catch(error => {
                console.log('error', error)
                return response.status(200).json(error);
            })
    }
}
module.exports = MensajesHTTPController;