const mongoose = require('mongoose');
const { Schema, Types } = mongoose
const mongoosePaginate = require('mongoose-paginate-v2')
const mongoosePaginateAggregate = require('mongoose-aggregate-paginate-v2')

const { ObjectId } = Types

const SesionesIntentos = new Schema({
    usuario_id: {
        type: ObjectId,
        require: true,
        ref: 'usuarios'
    },
    estatus: {
        type: Boolean,
        default: false,
    },

    ip: {
        type: String,
        require: true,
    },
	email: {
        type: String,
        require: true,
    },
    sesion_id: {
        type: ObjectId,
        ref: 'sesiones'
    },
	
	estatus: {
        type: String,
        default: false,
    },
}, {
    timestamps: true
})


SesionesIntentos.statics.obtenerIntentosSesion = function (usuario_id, ip ) {
    
    let $or = [
		{ ip },
	]

	if (usuario_id)
		$or.push({ usuario_id: new ObjectId(usuario_id), })

    return this.model('sesiones_intentos').aggregate([
		{
			$match: {
				estatus: false,
				$or
			}
		},
		{
			$match: {
				$expr: {
					$and: [
						{
							$gt: [
								"$createdAt",
								{
									$dateSubtract: {
										startDate: "$$NOW",
										unit: "minute",
										amount: 1440,
									},
								},
							]
						}
					]
				}
			},
		},
		{
			$addFields: {
				minutes: {
					$dateDiff: {
						startDate: {
							$dateSubtract: {
								startDate: "$$NOW",
								unit: "minute",
								amount: 1440,
							},
						},
						endDate: "$createdAt",
						unit: 'minute',
					}
				}
			}
		}
	])


}

SesionesIntentos.methods.setError = async function (error) {
	this.error = error
	await this.save()
	return error
}

SesionesIntentos.methods.setSession = async function (sesion_id) {
	this.estatus = true
	this.sesion_id = sesion_id
	return this.save()
}

SesionesIntentos.plugin(mongoosePaginate);
SesionesIntentos.plugin(mongoosePaginateAggregate)

module.exports = mongoose.model('sesiones_intentos', SesionesIntentos);