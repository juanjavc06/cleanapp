const mongoose = require('mongoose')

const Decimal = require('decimal.js');
const CostosProspectos = require('../../models/costes_prospectos');
const { modulosPermisos } = require('../Permissions')
const { ObjectId } = mongoose.Types;


/**
 * @class CostosProspectosController
 * @description
 */
class CostosProspectosController {

	/**
     * @static
     * @memberof CostosProspectosController
     *
     * @method add
     * @description creamos un nuevo registro de costo_prospecto
     * */
    static add = async ({ body, user }, response) => {

    	body.usuario_id = user._id;

    	let costo_prospecto = new CostosProspectos(body)

    	costo_prospecto.save()
    	.then(costo_prospecto => {
    		return response.status(200).json(costo_prospecto)
    	}).catch(error => {
    		console.log("error", error);
    		return response.status(400).json({message: "Error al crear el registro"})
    	})

    }

    /**
     * @static
     * @memberof CostosProspectosController
     *
     * @method update
     * @description creamos un nuevo registro de costo_prospecto
     * */
    static update = async ({ body, user }, response) => {

    	let costo_prospecto = await CostosProspectos.findOne({_id: body.costo_prospecto_id})
    	if(!costo_prospecto) return response.status(400).json({message: "Registro no encontrado"})

    	if(body.costo != undefined) costo_prospecto.costo = Decimal(body.costo).toDecimalPlaces(2).toNumber();
    	if(body.fecha_inicio != undefined) costo_prospecto.fecha_inicio = body.fecha_inicio;
    	if(body.fecha_final != undefined) costo_prospecto.fecha_final = body.fecha_final;
    	if(body.proyecto_id != undefined) costo_prospecto.proyecto_id = body.proyecto_id;

    	costo_prospecto.save()
    	.then(costo_prospecto => {
    		return response.status(200).json(costo_prospecto)
    	}).catch(error => {
    		console.log("error", error);
    		return response.status(400).json({message: "Error al actualizar el registro"})
    	})

    }

    /**
     * @static
     * @memberof CostosProspectosController
     *
     * @method get
     * @description creamos un nuevo registro de costo_prospecto
     * */
    static get = async ({ params, user }, response) => {

    	let costo_prospecto = await CostosProspectos.findOne({_id: params.id})
    		.populate("proyecto_id")
    		.populate("usuario_id")

    	if(!costo_prospecto) return response.status(400).json({message: "Registro no encontrado"})

    	return response.status(200).json(costo_prospecto)
    }

     /**
     * @static
     * @memberof UsuariosController
     *
     * @function delete
     * @description Elimina un usuario
     * */
    static delete = async ({ params, user }, response) => {

        await CostosProspectos.findOneAndDelete({ _id: params.id })
            .then(async () => {
                return response.status(200).json({message: "Registro eliminado"})
            })
            .catch((error) => {
            	console.log("error", error);
                return response.status(200).json({message: "Registro no eliminado"})
            });

    };

     /**
     * @static
     * @memberof CostosProspectosController
     *
     * @method list
     * @description creamos un nuevo registro de costo_prospecto
     * */
    static list = async ({ body, user }, response) => {


    	let pipeline = []

        if (body.proyecto_id) {
            pipeline.push({
                '$match': {
                	proyecto_id:  new ObjectId(body.proyecto_id)
                }
            })
        }

        pipeline.push(
            {
                '$lookup': {
                    'from': "proyectos",
                    'localField': "proyecto_id",
                    'foreignField': "_id",
                    'as': "proyecto_id",
                }
            },
            {
                '$addFields': { 
                    'proyecto_id': {
                        '$arrayElemAt': [
                            '$proyecto_id', 0
                        ]
                    }
                }
            }
        )

        let costos_prospectos = await CostosProspectos.aggregatePaginate(CostosProspectos.aggregate(pipeline), {
            page: (body.page == undefined) ? 1 : body.page,
            limit: (body.limit == undefined) ? 10 : body.limit,
        })
        return response.status(200).json(costos_prospectos);

    }

}

module.exports = CostosProspectosController;