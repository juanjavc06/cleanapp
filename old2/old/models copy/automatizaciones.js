const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');
const mongoosePaginateAggregate = require('mongoose-aggregate-paginate-v2')

const { Schema, Types } = mongoose;
const { ObjectId } = Types

const Eventos = new Schema({
    evento: String,
})

const Acciones = new Schema({
    accion: String,
    // usuario_id: [
    //     {
    //         type: ObjectId,
    //         ref: 'usuarios',
    //     }
    // ],
    // roles_id: [
    //     {
    //         type: ObjectId,
    //         ref: 'roles',
    //     }
    // ],
    collection: String,
    tipo: String,

    //Para los correos electronicos
    asunto: String,
    email_template_id: {
        type: ObjectId,
        ref: 'emails_templates',
    },
    email_id: {
        type: ObjectId,
        ref: 'emails',
    },

    //para lo demas
    messenger_plantilla_id: String,
    whatsapp_plantilla_id: String,
})

const Automatizaciones = new Schema({
    nombre: {
        type: String,
        required: true
    },
    descripcion: {
        type: String,
        required: true
    },
    proyectos_id: [
        {
            type: ObjectId,
            ref: 'proyectos',
        }
    ],
    red_social_id: {
        type: ObjectId,
        ref: 'redes_sociales',
    },
    correo_electronico_id: {
        type: ObjectId,
        ref: 'emails',
    },
   
    usuario_id: {
        type: ObjectId,
        ref: 'usuarios',
        require: true
    },
    activo: {
        type: Boolean,
        required: true,
        default: false
    },

    eventos: [ Eventos ],
    acciones: [ Acciones ],
}, { timestamps: true });


Automatizaciones.plugin(mongoosePaginate);
Automatizaciones.plugin(mongoosePaginateAggregate);

let AutomatizacionesModel = module.exports = mongoose.model('automatizaciones', Automatizaciones);
AutomatizacionesModel.aggregatePaginate.options = {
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
module.exports = AutomatizacionesModel;
