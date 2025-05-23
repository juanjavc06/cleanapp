const axios = require("axios")

/**API KEY AUTHORIZACION */
axios.defaults.headers.common['Authorization'] = `AccessKey ${process.env.MESSAGE_BIRD}`;
/**All paths referenced uses the following base URL: */
axios.defaults.baseURL = process.env.MESSABE_BIRD_URL;

/**
 * @class MensajesHTTPController
 * @description Realiza la conexion para el envio  y recepcion de mensajes con el API de messagebird a traves de HTTP
 * @doc https://developers.messagebird.com/api/ 
 * 
 * */
class MensajesHTTPController {

    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * @description Peticion para iniciar la conversacion
     * @param {
     *    to: Number,
     *    channelId: String,
     *    type: 'text',
     *    content: { 'text': String },
     *    } params 
     * @return {*} response
     * @return {Array} errors [{code,description,parameter}]
     */
    static start = (params) => {

        const response = axios.post('/conversations/start', params)
            .then(_res => {
                return {
                    status: _res.status,
                    data: _res.data,
                    id: _res.data.id
                }
            })
            .catch(error => {
                let errores = error.response;
                console.log('errores', errores.data)
                return {
                    status: errores.status,
                    data: errores.data
                }
            })
        return response;
    }

    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * @description Peticion para responder una conversacion
     * @param {String} conversacion_id ID de la conversacion
     * @param {
     *      type:String,
     *      content:{
     *          text:String
     *      }
     *    } params 
     * @return {Array} errors [{code,description,parameter}]
     * 
     */
    static reply = (conversation_id, params) => {
        const response = axios.post('/conversations/' + conversation_id + '/messages', params)
            .then(res => {
                return res.data
            })
            .catch(error => {
                let errores = error.response;
                console.log('errores', errores)
                return {
                    status: errores.status,
                    data: errores.data
                }
            })
        return response;
    }

    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * @description Envíe un mensaje a un destinatario específico en una plataforma específica. 
     * Si ya existe una conversación activa para el destinatario, 
     * la conversación se reanudará. En caso de que no haya una conversación activa, se crea una nueva.
     * @param  {
     *       to: String,
     *       from: ChannelID,
     *       type: 'text',
     *       content: {text: String }
     *       } params
     * @return {Array} errors [{code,description,parameter}]
     * 
     */
    static send = (params) => {
        const response = axios.post('send', params)
            .then(res => {
                return {
                    id: res.data.id, //id del mensaje,no de la conversacion
                    status: res.data.status
                }
            })
            .catch(error => {
                let errores = error.response;
                return {
                    status: errores.status,
                    data: errores.data
                }
            })
        return response;

    }

    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * @description Obtiene una conversacion por su ID
     * @param {Number} limit limite de elementos por pagina
     * @param {Number} page pagina a buscar
     * @param {String} id ID de la conversacion
     * 
     * @return {Array} errors [{code,description,parameter}]
     * 
     */
    static getConversationById = (id, limit = 20, page = 1) => {

        //para la paginacion de la conversacion
        let offset = (page - 1) * limit;

        let params = {
            offset: offset,
            limit: limit
        };
        const response = axios.get('/conversations/' + id, {
            params: params,
        })
            .then(res => {
                return res.data
            })
            .catch(error => {
                let errores = error.response;
                console.log('errores', errores)
                return {
                    status: errores.status,
                    data: errores.data
                }
            })
        return response;
    }

    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * @description Obtiene los mensajes de una conversacion especifica
     * @param limit Limite de elementos por pagina
     * @param page Pagina a cargar
     * @param {String} id ID de la conversacion
     * 
     * @return {Array} errors [{code,description,parameter}]
     * 
     */
    static getMessagesPerConversation = (id, page = 1, limit = 20,) => {

        let offset = (page - 1) * limit;

        let params = {
            offset: offset,
            limit: limit
        };
        const response = axios.get('/conversations/' + id + '/messages', {
            params: params,
        })
            .then(res => {
                return res.data
            })
            .catch(error => {
                let errores = error.response;
                console.log('errores', errores)
                return {
                    status: errores.status,
                    data: errores.data
                }
            })

        return response;
    }

    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * @description Obtiene una conversacion por el contacto
     * @param id Id del contacto
     * 
     * @return {Array} errors [{code,description,parameter}]
     * 
     */
    static getConversationByContact = (id) => {
        const response = axios.get('/v1/conversations/contact/' + id)
            .then(res => {
                return res.data
            })
            .catch(error => {
                let errores = error.response;
                console.log('errores', errores)
                return {
                    status: errores.status,
                    data: errores.data
                }
            })

        return response
    }

    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * @description Obtiene una lista de todas las conversaciones ordenadas por el campo
     *  `lastReceivedDatetime` para que todas las conversaciones con mensajes nuevos aparezcan primero.
     * @param {
     *  limit:Number,
     *  offset:Number
     * } params
     * 
     * @return {Array} errors [{code,description,parameter}]
     * 
     */
    static getAllConversations = (params) => {
        const response = axios.get('/conversations', {
            params: params,
        })
            .then(res => {
                return res.data
            })
            .catch(error => {
                let errores = error.response;
                console.log('errores', errores)
                return {
                    status: errores.status,
                    data: errores.data
                }
            })

        return response;
    }

    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * @description Da de alta un ENDPOINT para el webhook de MessageBird
     * @param  {
     *   events: [
     *      'message.created',
     *      'message.updated'
     *   ],
     *   channelId: 'canaldelosmensajes',
     *   url: 'https://url/webhook',
     *   'settings': {
     *   'expected_http_code': '2xx',
     *   'headers': {
     *      'from': 'messagebird'
     *    },
     * } params
     *   
     */
    static CreateWebhooks = (params) => {
        const response = axios.post('/webhooks', params)
            .then(res => {
                return res.data
            })
            .catch(error => {
                let errores = error.response;
                console.log('errores', errores)
                return {
                    status: errores.status,
                    data: errores.data
                }
            })
        return response
    }

    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * @description Obtiene la lista de todos los webhooks 
     */
    static listWebhooks = () => {
        const response = axios.get('/webhooks')
            .then(res => {
                return res.data
            })
            .catch(error => {
                let errores = error.response;
                console.log('errores', errores)
                return {
                    status: errores.status,
                    data: errores.data
                }
            })

        return response
    }

    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * @description Obtiene la lista de los templates 
     * la url es diferente a la de base, por eso se pone completa
     */
    static listTemplates = () => {
        const response = axios.get(
            "https://integrations.messagebird.com/v3/platforms/whatsapp/templates",
            {
                params: {},
                headers: {
                    'Authorization': `AccessKey ${process.env.MESSAGE_BIRD}`,
                    'Content-Type': 'application/json'
                }
            }
        )
            .then(res => {
                return res.data
            })
            .catch(error => {
                let errores = error.response;
                console.log('errores', errores)
                return {
                    status: errores.status,
                    data: errores.data
                }
            })

        return response
    }


    /**
     *
     *
     * @static
     * @memberof MensajesHTTPController
     * @description Actualiza un webhook especifico
     */
    static UpdateWebhook = (id, params) => {
        const response = axios.patch('/webhooks/' + id, params)
            .then(res => {
                return res.data
            })
            .catch(error => {
                let errores = error.response;
                console.log('errores', errores)
                return {
                    status: errores.status,
                    data: errores.data
                }
            })

        return response
    }
}
module.exports = MensajesHTTPController;