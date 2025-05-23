const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const mongoosePaginatorAgregate = require('mongoose-aggregate-paginate-v2');

const Estatus = new Schema({
    nombre: {
        type: String,
        required: true
    },
    descripcion: {
        type: String,
    },
    color: {
        type: String,
        // default: 'b32400',
    },
    /**
     * 0 -> Perdido
     * 1 -> Inicio
     * 2 -> Progreso
     * 3 -> Completado
     * */
    tipo: {
        type: Number,
        require: true
    },

    orden: {
        type: Number,
        require: true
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
Estatus.plugin(mongoosePaginatorAgregate);
module.exports = mongoose.model('estatus', Estatus);




