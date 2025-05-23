const mongoose = require('mongoose')
const { ObjectId } = mongoose.Types;

const Bitacora = require('../../models/bitacora');
const Usuarios = require('../../models/usuarios');
const Roles = require('../../models/roles');


/**
 * @class BitacoraController
 * @description Permite la gestión de la bitacora
 * */
class BitacoraController {

    /**
    * @
    * @memberof BitacoraController
    *
    * @function list
    * @description Lista toda la bitacora .
    * */
    list = async ({ query, cliente, user }, response) => {

        let pipeline = [{
            $sort: {
                createdAt: -1
            }
        }, {
            $lookup: {
              from: "usuarios",
              localField: "usuario",
              foreignField: "_id",
              as: "usuario",
            },
          },
          {
            $addFields: {
              usuario: {
                $first: "$usuario",
              },
            },
          }]

        if(user?.rol_id?.tipo !== 1) return response.status(200).json('No eres un dueño')

        const bitacora = await Bitacora.aggregatePaginate(Bitacora.aggregate(pipeline), {
            page: (query.page == undefined) ? 1 : parseInt(query.page),
            limit: (query.limit == undefined) ? 10 : parseInt(query.limit),
        })

        response.status(200).json(bitacora)
    };

    /**
     * @
     * @memberof BitacoraController
     *
     * @function get
     * @description Obtiene la información de una entrada de la bitacora
     * */
    get = async ({ params }, response) => Bitacora.findOne({ _id: ObjectId(params.bitacora_id) })
        .then(b => response.status(200).json(b))
        .catch((err) => response.status(400).json('No existe la bitacora.'))
}

module.exports = BitacoraController