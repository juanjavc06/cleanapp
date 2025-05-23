const Industrias = require('../../models/industrias');

/**
 *
 *
 * @class IndustriasController
 *
 * Sirve para agregar un proveedor
 */
class IndustriasController {


    /**
     * @static
     * @memberof IndustriasController
     *
     * @method add
     * @description Agregar una industria.
     *
     * @request Peticion enviada al servidor desde el front
     * @response Respuesta desde el servidor al front
     */
    static add = async (request, response) => {
        let industria = new Industrias(request.body);
        industria.save()
            .then(industria => {
                response.status(201).json(industria)
            })
            .catch(error =>
                response.status(400).json(error)
            )
    }

    /**
     * @static
     * @memberof IndustriasController
     *
     * @method update
     * @description Actualiza una industria.
     *
     * @request Peticion enviada al servidor desde el front
     * @response Respuesta desde el servidor al front
     */
    static update = async (request, response) => {

        Industrias.findOne({ _id: request.body.id })
            .then(industry => {
                if (request.body.nombre !== undefined) industry.nombre = request.body.nombre;
                if (request.body.descripcion !== undefined) industry.descripcion = request.body.descripcion;
                industry.save()
                    .then(() => {
                        response.status(200).json(industry)
                    })
                    .catch(error => {
                        response.status(400).json(error)
                    })

            })
            .catch(error =>
                response.status(400).json(error)
            );
    };

    /**
     * @static
     * @memberof IndustriasController
     *
     * @method delete
     * @description Elimina la industria segun el id.
     *
     * @request Si elimina un departamento ELMINARA A TODOS SUS USUARIOS!!!!
     * @response Respuesta desde el servidor al front
     */
    static delete = async (request, response) => {
        Industrias.deleteOne({ _id: request.body.id })
            .then(async industria => {
                response.status(200).json(industria)
            })
            .catch(error =>
                response.status(400).json(error)
            );
    };

    /**
     * @static
     * @memberof IndustriasController
     *
     * @method get
     * @description Obtiene una industria
     *
     * @request Si elimina un departamento ELMINARA A TODOS SUS USUARIOS!!!!
     * @response Respuesta desde el servidor al front
     */
    static get = async (request, response) => {
        Industrias.findOne({ _id: request.body.id })
            .then(industria => {
                response.status(200).json(industria)
            })
            .catch(error =>
                response.status(400).json(error)
            );
    };

    /**
     * @static
     * @memberof IndustriasController
     *
     * @param search
     * @description para buscar en las industrias.
     *
     * @function pagination
     * @description Obtiene el paginado de departamentos.
     * */
    static list = async (request, response) => {
        let body = request.query;

        let query = (body.search !== undefined) ? {
            $or: [
                {
                    //new RegExp('Mongo', 'i')
                    nombre: new RegExp(body.search, 'ig')
                },
                {
                    //new RegExp('Mongo', 'i')
                    descripcion: new RegExp(body.search, 'ig')
                }
            ]
        } : {};
        if (body.paginate === undefined)
            Industrias.find(query)
                .then(industria => {
                    // console.log('success',success)
                    response.json(industria)
                })
                .catch(error => response.json(error))
    };
}

module.exports = IndustriasController;

