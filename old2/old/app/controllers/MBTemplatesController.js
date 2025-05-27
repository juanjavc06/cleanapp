const MBTemplates = require("../Messages/TemplatesController")

/**
 * @class MBTemplatesController
 * @description
 */
class MBTemplatesController {


    /**
          *
          * @method add
          * @memberof MBTemplatesController
          * @description Añade una nueva plantilla
          */
    create = async ({ body }, response) => {


        await MBTemplates.create(body)
            .then(e => {
                // console.log('enviando ...', e)
                if (e.status >= 400)
                    return response.status(400).json(e.data);

                return res.status(200).json(e.data)
            })
            .catch(error => {
                return response.status(400).json(error);
            })
    }



    /**
          * @method delete
          * @memberof MBTemplatesController
          * @description Elimina una plantilla
          */
    delete = async ({ query, user }, response) => {

        const { name } = query

        await MBTemplates.delete(name)
            .then(e => {
                if (e.status >= 400)
                    return response.status(400).json(e.data);

                return res.status(200).json(e)
            })
            .catch(error => {
                return response.status(400).json(error);
            })
    };

    /**
          * @method get
          * @memberof MBTemplatesController
          * @description Obtiene una plantilla
          */
    get = async ({ query }, response) => {

        await MBTemplates.get(query.name)
            .then(e => {
                if (e.status >= 400)
                    return response.status(400).json(e.data);

                return res.status(200).json(e.data)
            })
            .catch(error => {
                return response.status(400).json(error);
            })
    };


    /**
          * @method list
          * @memberof MBTemplatesController
          * @description Obtiene un listado de todas las plantillas 
          */
    list = async ({ query }, response) => {

        console.log('query tm',query)
        let { page, limit } = query

        MBTemplates.list(parseInt(page), parseInt(limit))
            .then(e => {
                return response.status(200).json( e )
            })
            .catch(error => {
                console.log('error',error)
                return response.status(400).json(error);
            })

    }



}

module.exports = MBTemplatesController