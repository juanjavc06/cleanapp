

const mongoose = require('mongoose');
const Prospectos = require('../../models/prospectos')
const Proyectos = require('../../models/proyectos')
const ProspectosActualizaciones = require('../../models/prospecto_actualizaciones')
const messagebird = require('messagebird')(process.env.MESSAGE_BIRD);
/**
 * @class MensajesController
 * @description Realiza la conexion para el envio  y recepcion de mensajes con el API de messagebird
 */

class MensajesController {




    /**
   *
   * @static
   * @memberof MensajesController
   * @description Inicia una conversacion con el chat enviando una plantilla
   */
    static startConversation = async ({ body }, res) => {
        console.log('startConversation', body);

        //Obtenemos el prospecto para obtener su informacion
        let prospecto = await Prospectos.findOne({ _id: body.prospecto_id })

        let data;

        try {
            data = await this.updateConversacionProspecto(prospecto._id, conversacion_id, body.tipo_chat)
            return res.status(200).json(data)

        }
        catch (e) {
            console.log('e', e)
            return res.status(400).json(e)

        }



    }



    /**
     *
     *
     * @static
     * @memberof MensajesController
     * @description Metodo para obtener las peticiones del API y enviarlas al front
     */
    static getConversationMessages = async ({ query }, res) => {
        console.log('getConversationMessages', query);

        let limit = parseInt(query.limit);
        let page = parseInt(query.page);
        let data;
        try {
            data = this.getConversationFromAPI(limit, page, query.conversacion_id)
            return res.status(200).json(data)
        }
        catch (e) {
            return res.status(400).json(e)
        }

    }

    /**
     *
     *
     * @static
     * @memberof MensajesController
     * @description Responder a una conversacion
     */
    static replyConversation = async ({ body }, res) => {
        console.log('replyConversation', body);

        let params = {
            'type': 'text',
            'content': {
                'text': body.text
            }
        };

        messagebird.conversations.reply(body.id_conversacion, params, function (err, response) {
            if (err) {
                console.log(err);
                return res.status(400).json({
                    data: err,
                })
            }
            return res.status(200).json({
                data: response,
            })
        });

    }

    /**
     *
     *
     * @static
     * @memberof MensajesController
     * @description Metodo para ser llamado desde el API y envia el socket de un mensaje nuevo al otro.
     */
    static conversationsWebhookAPI = async ({ body, app }, res) => {
        console.log('conversationsWebhookAPI', body)
        let prospecto = this.updateOrCreateProspecto(body.conversation, body.contact, body.message)
        app.io.in(body.conversation.id).emit('/webhook', { sucess: true })

        return res.status(200).json(body)
    }

    /**
    *
    *
    * @static
    * @memberof MensajesHTTPController
    * @description Crea un nuevo prospecto cuando llega un nuevo mensaje de WhatsApp
    */
    static updateOrCreateProspecto = async (conversation, contact, message) => {
        let prospecto = await Prospectos.findOne({ whatsapp_id: conversation.id })

        //si no existe el prospecto lo creo
        if (!prospecto) {
            console.log('prospecto nuevo...')
            //manantial
            //otro 6480d712a7d6e2ce38080b00
            let proyecto = await Proyectos.findOne({ _id: new ObjectId('6480d712a7d6e2ce38080b00') })
            let estatus = await Estatuses.findOne({ proyecto_id: proyecto._id, tipo: 1, orden: 0 })

            prospecto = await Prospectos.create({
                nombre: contact.displayName,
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
            console.log('se creo nuevo prospecto...')
        }

        console.log('prospecto_id', prospecto._id)

        return prospecto;
    }


    /**
     * @static
     * @memberof MensajesController
     * @description Envia la plantilla al prospecto
     */
    static sendPlantilla = async ({ body }, res) => {
        let prospecto = await Prospectos.findOne({ _id: body.prospecto_id })
        console.log('body', body)
        console.log('send plantilla prospecto', prospecto._id)


        let params = {
            "to": prospecto.telefono,
            "type": "hsm",
            "from": "55c7cad2-7b2b-4878-8501-9db7407113f5",
            'channelId': '18e38a4c-ba10-4cfe-878d-bc73d0beb535',
            "content": {
                "hsm": {
                    "namespace": "e9730c3b_c9df_4583_b62f_35d662aeea86",
                    "templateName": body.plantilla_id,
                    "language": {
                        "policy": "deterministic",
                        "code": "es"
                    }
                }
            }
        }
        messagebird.conversations.start(params, function (err, response) {
            if (err) {
                console.log('error', err)
                return res.status(400).json(err)
            }
            return res.status(200).json(response.message)
        })

    }

    /**
     *
     *
     * @static
     * @param {number} [limit=20]
     * @param {number} [page=1]
     * @memberof MensajesController
     * @description Metodo que hace la peticion a la API para obtener todas las conversaciones    
     */
    static getConversationsFromAPI(limit = 20, page = 1) {

        let offset = (page - 1) * limit;
        console.log('offset', offset)

        messagebird.conversations.list(limit, offset, function (err, response) {
            if (err) {
                console.log('EEEE', err)
                return err;
            }
            console.log('response.items', response.items)
            return response.items

        })
    }

    /**
     *
     *
     * @static
     * @param {*} limit
     * @param {*} page
     * @param {*} id_conversacion
     * @memberof MensajesController
     * @description
     */
    static getConversationFromAPI(limit = 20, page = 1, id_conversacion) {

        let offset = (page - 1) * limit;

        messagebird.conversations.listMessages(id_conversacion, limit, offset, function (err, response) {
            if (err) {
                return err;
            }

            let mensajes = response.items.map(function iterateItems(item) {
                return item;
            }).reverse(); //para obtenerlos ordenados del mas reciente al mas viejo

            return mensajes
        });
    }

    /**
     *
     *
     * @static
     * @memberof MensajesController\
     * @description Actualiza el prospecto con su identificador de la conversacion
     * @param {ObjectId} id del prospecto
     * @param {String} conversacion_id ya sea whatsapp/messenger
     * @param {String} tipo_chat si es de whatsapp/messenger
     */
    static updateConversacionProspecto = async (id, conversacion_id, tipo_chat) => {

        let prospecto = await Prospectos.findOne({ _id: id });
        let data;
        if (conversacion_id == undefined) {

            let params = {
                'to': prospecto.telefono,
                'channelId': '18e38a4c-ba10-4cfe-878d-bc73d0beb535',
                'type': 'hsm',
                'content': {
                    'hsm': {
                        'namespace': 'e9730c3b_c9df_4583_b62f_35d662aeea86',
                        'templateName': 'etoile',
                        'language': {
                            'policy': 'deterministic',
                            'code': 'en'
                        },
                    }
                }

            }

            messagebird.conversations.start(params, function (err, response) {
                console.log('messagebird.conversations.start');
                if (err) {
                    return err
                }

                //Se edita el prospecto para guardar la conversacion
                if (response.status == "active" || (response.status >= 200 && response.status <= 400)) {
                    prospecto.whatsapp_id = response.id;
                    prospecto.save()
                }

                return response

            });
        }
        else {
            try {
                data = this.getConversationFromAPI(20, 1, prospecto.whatsapp_id)
            }
            catch (e) {
                return e
            }
        }
        return data
    }

    static Customwebhook = async ({ body }, res) => {

        let params = {
            "events": ["message.created", "message.updated"],
            "channelId": "18e38a4c-ba10-4cfe-878d-bc73d0beb535",
            "url": "https://humanistics.blah.software:4101/webhook",
            "settings": {
                "expected_http_code": "2xx"
            }
        }

        messagebird.conversations.webhooks.create(params, function (err, response) {
            if (err) {
                return err;
            }

            return response;
        })
    }

}
module.exports = MensajesController;