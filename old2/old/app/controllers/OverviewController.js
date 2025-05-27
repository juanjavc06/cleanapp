const Prospectos = require('../../models/prospectos');
const Citas = require('../../models/citas');

const CostosProspectos = require('../../models/costes_prospectos');
const mongoose = require('mongoose');
const { default: Decimal } = require('decimal.js');

const ObjectId = mongoose.Types.ObjectId;
const moment = require('moment')
/**
 * @class OverviewController.js
 * @description Consultas de datos para el dashboard nuevo (overview)
 */
class OverviewController {


	/**
	 *
	 *
	 * @static
	 * @memberof OverviewController
	 */
	static overview = async ({ user, query }, response) => {

		const { plazo, proyecto_id, asesor_id } = query;
		/**filtro por proyecto/asesor */
		let pipeline_filtros = []

		/**rango de fechas a consultar */
		let pipeline_fechas = []
		let pipeline_previas = []


		//filtra por asesor selccionado si el usuario es dueño
		if (asesor_id && user.rol_id.tipo == 1) pipeline_filtros.push({
			'$match': {
				'asignado_a': new ObjectId(asesor_id)
			}
		})

		//filtra por usuario asesor
		if (user.rol_id.tipo != 1)
			pipeline_filtros.push({
				'$match': {
					'asignado_a': new ObjectId(user._id)
				}
			})

		//filtra porproyecto
		if (proyecto_id)
			pipeline_filtros.push({
				'$match': {
					'proyecto_id': new ObjectId(proyecto_id)
				}
			})


		//filtro por periodo
		if(Array.isArray(query.fechas) && query.fechas?.length == 2 ){

			let fechaIncial = moment(query.fechas[0])
			let fechaFinal = moment(query.fechas[1])

			// Calcular la diferencia en días entre las fechas de inicio y fin
			const diasDiferencia = fechaFinal.diff(fechaIncial, 'days');

			// Fechas de inicio y fin del período previo
			let fechaIncialPrevio = fechaIncial.clone().subtract(diasDiferencia, 'days');
			let fechaFinalPrevio = fechaIncial.clone().subtract(1, 'days');

			//rango de dias seleccionado
			pipeline_fechas.push({
				$match:{
					fecha:{
						$gte: fechaIncial.toDate(),
	            		$lte: fechaFinal.toDate()
					}
				}
			})

			//rango de dias periodo previo
			pipeline_previas.push({
				$match:{
					fecha:{
						$gte: fechaIncialPrevio.toDate(),
	            		$lte: fechaFinalPrevio.toDate()
					}
				}
			})
		}

		//Obtener datos de ventas realizadas, prospectos con estatus 3
		let ventas = await this.getVentas(pipeline_filtros, pipeline_fechas)
		let ventas_old = await this.getVentas(pipeline_filtros, pipeline_previas)

		//citas generadas
		let visitas = await this.getVisitas(pipeline_filtros, pipeline_fechas)
		let visitas_old = await this.getVisitas(pipeline_filtros, pipeline_previas)


		// let ventas_asesor = await this.getVentas(pipeline_filtros, pipeline_fechas)
		let costos = await this.getCostos(pipeline_filtros, query.fechas)
		let costos_old = await this.getCostos(pipeline_filtros, query.fechas, true)
		console.log("costos_old", costos_old);


		return response.status(200).json({
			ventas: {
				actuales: ventas,
				previas: ventas_old,
				porcentaje: 0
			},
			costos: {
				actuales: costos,
				previas: costos_old,
				porcentaje: 0
			},
			visitas: {
				actuales: visitas,
				previas: visitas_old,
				porcentaje: 0

			}
		})
	}



	/**
	 * @static
	 * @memberof OverviewController
	 * @descrition Obtiene los prospectos marcados como vendidos ( estatus: 3 )
	 * 
	 */
	static getVentas = async (filtros, fechas) => {


		let pipeline = []
		pipeline.push(
			...filtros,
			...fechas,
			{
				'$lookup': {
					'from': 'estatuses',
					'localField': 'estatus_id',
					'foreignField': '_id',
					'as': 'estatus_id'
				}
			},
			{
				'$addFields': {
					'estatus_id': {
						'$arrayElemAt': [
							'$estatus_id', 0
						]
					}
				}
			},
			{
				$match: {
					"estatus_id.tipo": 3//completado
				},
			},
			{
				$group: {
					_id: null,
					total: {
						$sum: 1,
					},
				},
			},
		)

		//console.log("pipeline_getVEntas", require('util').inspect(pipeline, { showHidden: false, depth: null, colors: true }));

		const [resultado] = await Prospectos.aggregate(pipeline)

		return resultado?.total || 0
	}

	/**
	 * @static
	 * @memberof OverviewController
	 * @descrition Obtiene la cantidad de citas generadas
	 */
	static getVisitas = async (filtros, fechas) => {

		let pipeline = [
			...filtros,
			...fechas,
		]

		pipeline.push(
			{
				'$group': {
					'_id': null,
					'total': {
						'$sum': 1
					},
					'canceladas': {
						'$sum': {
							'$cond': [
								{
									'$eq': [
										'$estatus', 0
									]
								}, 1, 0
							]
						}
					},
					'creadas': {
						'$sum': {
							'$cond': [
								{
									'$eq': [
										'$estatus', 1
									]
								}, 1, 0
							]
						}
					},
					'confirmadas': {
						'$sum': {
							'$cond': [
								{
									'$eq': [
										'$estatus', 2
									]
								}, 1, 0
							]
						}
					},
					'finalizadas': {
						'$sum': {
							'$cond': [
								{
									'$eq': [
										'$estatus', 3
									]
								}, 1, 0
							]
						}
					}
				}
			}
		)
		let [citas] = await Citas.aggregate(pipeline)

		return citas?.total || 0;
	}

	static getCostos = async (filtros, fechas, old = false) => {


		let pipeline = [
			...filtros,
		]

		if(Array.isArray(fechas) && fechas.length == 2){

			let fechaIncial = moment(fechas[0])
			let fechaFinal = moment(fechas[1])

			// Calcular la diferencia en días entre las fechas de inicio y fin
			const diasDiferencia = fechaFinal.diff(fechaIncial, 'days');

			// Fechas de inicio y fin del período previo
			let fechaIncialPrevio = fechaIncial.clone().subtract(diasDiferencia, 'days');
			let fechaFinalPrevio = fechaIncial.clone().subtract(1, 'days');

			if(!old){
				pipeline.push({
					$match:{
						fecha_inicio: { $gte: fechaIncial.toDate(), $lte: fechaFinal.toDate() },
                        fecha_final: { $gte: fechaIncial.toDate(), $lte: fechaFinal.toDate() }
					}
				})
			}else{
				pipeline.push({
					$match:{
						fecha_inicio: { $gte: fechaIncialPrevio.toDate(), $lte: fechaFinalPrevio.toDate() },
                        fecha_final: { $gte: fechaIncialPrevio.toDate(), $lte: fechaFinalPrevio.toDate() }
					}
				})
			}



		}


		pipeline.push(
			{
				$group:{
					_id: null,
					total:{
						$avg: "$costo"
					},
					count:{
						$sum: 1
					}
				}
			}
		)

		let [costos] = await CostosProspectos.aggregate(pipeline);

		console.log('costos===>', costos)
		return costos?.total || 0;
	}

	

}
module.exports = OverviewController;
