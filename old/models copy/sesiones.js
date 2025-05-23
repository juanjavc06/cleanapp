const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const mongoosePaginate = require('mongoose-paginate-v2')
const mongoosePaginateAggregate = require('mongoose-aggregate-paginate-v2')

const Sesiones = new Schema({
    usuario_id: {
        type: Schema.Types.ObjectId,
        require: true,
        ref: 'usuarios'
    },
    vencimiento: {
        type: Date,
        required: true
    },
    keep_session: {
        type: Boolean, 
        default: false
    },
    status: {
        type: Boolean, 
        default: true
    },
    ip: {
        type: String, 
        default: true
    },
    
}, {
    timestamps: true
})

Sesiones.plugin(mongoosePaginate);
Sesiones.plugin(mongoosePaginateAggregate)


module.exports = mongoose.model('sesiones', Sesiones);