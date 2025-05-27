const mongoose = require('mongoose');

const mongoosePaginator = require('mongoose-paginate-v2');
const mongoosePaginatorAgregate = require('mongoose-aggregate-paginate-v2');

const { FileSchemaType } = require('../app/File')

const { Schema } = mongoose;
const { ObjectId } = Schema.Types
// feed de entradas en la bitacora o en el feed de este prospecto
const ProspectosActualizaciones = new Schema({
    entrada: String,
    usuario: {
        type: Schema.Types.ObjectId,
        ref: "usuarios"
    },
    prospecto_id: {
        type: ObjectId,
        ref: "prospectos"
    },
    cita_id: {
        type: ObjectId,
        ref: "citas"
    },
    timestamp: {
        type: Date,
        default: Date.now
    },
    //name changed comment -> is_comment
    is_comment: {
        type: mongoose.Schema.Types.Boolean,
        default: false
    },
    files: [FileSchemaType],

    automatico: {
        type: Boolean,
        default: false
    },
    respuestas: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'prospectos_actualizaciones'
    }],
    is_respuesta: {
        type: Boolean,
        default: false
    }



},
    { timestamps: true })

ProspectosActualizaciones.plugin(mongoosePaginator);
ProspectosActualizaciones.plugin(mongoosePaginatorAgregate);


let ProspectosActualizacionesModel = mongoose.model('prospectos_actualizaciones', ProspectosActualizaciones)
ProspectosActualizacionesModel.aggregatePaginate.options = {
    customLabels: {
        totalDocs: 'total',
        docs: 'data',
        limit: 'limit',
        page: 'page',
        nextPage: 'next',
        prevPage: 'prev',
        totalPages: 'pages',
    },
    collation: { locale: 'es' }
};
module.exports = ProspectosActualizacionesModel