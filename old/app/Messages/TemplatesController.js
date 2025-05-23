const axios = require("axios")


/**
 * @class TemplatesController
 * @description Realiza la conexion para el envio  y recepcion de templates para MessageBird
 * @doc https://developers.messagebird.com/api/integrations/#templates
 * 
 * */
class TemplatesController {

    /**
     *
     *
     * @static
     * @memberof TemplatesController
     * @description Crea un template
     * la url es diferente a la de base de MessageBird, por eso se pone completa
     * 
     * @params {
     *   name	:'',
     *   language	:'es | es_MX | en | en_US',
     *   components	:{
     *   type	:BODY | HEADER | FOOTER | BUTTONS
     *   format	: HEADER type
     *   text	:BODY type
     *   buttons	: {
     *       type :PHONE_NUMBER	| URL | QUICK_REPLY	
     *       text :	
     *      }},
     *   category	:'OTP   |  TRANSACTIONAL   |  MARKETING',
     * }
     */
    static create = (template) => {
        const response = axios.post(
            "https://integrations.messagebird.com/v2/platforms/whatsapp/templates",
            {
                headers: {
                    'Authorization': `AccessKey ${process.env.MESSAGE_BIRD}`,
                    'Content-Type': 'application/json'
                }
            },
            template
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
     * @memberof TemplatesController
     * @description Obtiene un template por su nombre 
     * la url es diferente a la de base, por eso se pone completa
     */
    static get = (name) => {
        const response = axios.get(
            "https://integrations.messagebird.com/v2/platforms/whatsapp/templates/" + name,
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
     * @memberof TemplatesController
     * @description Elimina un template por su nombre 
     * la url es diferente a la de base, por eso se pone completa
     */
    static delete = (name) => {
        const response = axios.delete(
            "https://integrations.messagebird.com/v2/platforms/whatsapp/templates/" + name,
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
     * @memberof TemplatesController
     * @description Obtiene la lista de los templates 
     * la url es diferente a la de base, por eso se pone completa
     */
    static list = (page, limit) => {

        page = parseInt(page);
        limit = parseInt(limit)
        let offset = (page - 1) * limit;

        let params = {
            offset: offset,
            limit: limit
        };
        const response = axios.get(
            "https://integrations.messagebird.com/v3/platforms/whatsapp/templates",
            {
                params: params,
                headers: {
                    'Authorization': `AccessKey ${process.env.MESSAGE_BIRD}`,
                    'Content-Type': 'application/json'
                }
            }
        )
            .then(res => {
                console.log('enviando...')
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
module.exports = TemplatesController;