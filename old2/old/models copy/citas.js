const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const moment = require('moment');
const { ObjectId } = mongoose.Types

const Citas = new Schema({

    prospecto_id: {
        type: Schema.Types.ObjectId,
        ref: 'prospectos',
    },

    proyecto_id: {
        type: Schema.Types.ObjectId,
        ref: 'proyectos',
    },

    //usuario que crea la cita
    usuario_id: {
        type: Schema.Types.ObjectId,
        ref: 'usuarios',
    },
    //usuario que atiende a la cita
    asesor_id: {
        type: Schema.Types.ObjectId,
        ref: 'usuarios',
    },

    fecha: {
        type: Date,
        required: true,
    },

    duracion: {
        type: Number,
        required: true,
        default: 0.5
    },
    descripcion: {
        type: String
    },
    asistio: {
        type: Boolean
    },
    feedback: {
        type: String
    },
    valoracion: {
        type: Number,
        default: 0
    },

    // 0 Cancelada
    // 1 Creada
    // 2 Confirmada
    // 3 Concluida // tambien aplica cuando estatus es mayor a 4
    estatus: {
        type: Number,
        default: 1
    },



}, { timestamps: true })


Citas.statics.getLastByProspecto = async function (id) {

    let pipeline = []
    let fecha_hoy = moment()
    console.log('Buscando citas del  prospecto', id)
    console.log('Buscando para la fecha de.', fecha_hoy.format('DD/MM/YYYY hh:mm'))

    let fecha_date = new Date(fecha_hoy)
    //buscar la ultima cita registrada del prospecto
    pipeline.push(
        {
            '$match': {
                'prospecto_id': id,
                'fecha': {
                    '$lte': fecha_date
                },
                'asistio': {
                    $exists: false,
                },
            }
        }, {
        '$sort': {
            'fecha': -1
        }
    }, {
        '$limit': 1
    })

    let [data] = await this.model('citas').aggregate(pipeline)


    console.log('cita encontrada', data)
    return data

}

Citas.statics.getLastVisita = async function (id) {

    let pipeline = []
    let fecha_hoy = moment()
    console.log('Buscando ultima citas del  prospecto', id)

    let fecha_date = new Date(fecha_hoy)
    //buscar la ultima cita registrada del prospecto
    pipeline.push(
        {
            '$match': {
                'prospecto_id': id,
                'fecha': {
                    '$lte': fecha_date
                },
                $expr: {
                    $and: [
                        { $gte: ["$estatus", 3] },
                    ]
                }
            }
        }, {
        '$sort': {
            'fecha': -1
        }
    }, {
        '$limit': 1
    })

    let [data] = await this.model('citas').aggregate(pipeline)


    console.log('cita encontrada', data)
    return data

}
module.exports = mongoose.model('citas', Citas);