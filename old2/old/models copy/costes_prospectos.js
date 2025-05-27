const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const mongoosePaginate = require('mongoose-paginate-v2')
const mongooseAggregatePaginateV2 = require('mongoose-aggregate-paginate-v2')

const CostesProspectos = new Schema({
    costo: {
        type: Number,
    },
    fecha_inicio: {
        type: Date,
    },
    fecha_final: {
        type: Date,
    },
    proyecto_id: {
        type: Schema.Types.ObjectId,
        ref: 'proyectos'
    },
    usuario_id: {
        type: Schema.Types.ObjectId,
        ref: 'usuarios'
    }
},
    { timestamps: true }
)

CostesProspectos.plugin(mongoosePaginate);
CostesProspectos.plugin(mongooseAggregatePaginateV2);

module.exports = mongoose.model('costes_prospectos', CostesProspectos);




