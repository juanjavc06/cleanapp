const mongoose = require('mongoose')
const mongoosePaginator = require('mongoose-paginate-v2')
const mongoosePaginatorAgregate = require('mongoose-aggregate-paginate-v2')

const { FileSchemaType } = require('../app/File')

const Schema = mongoose.Schema

const Proyectos = new Schema(
    {
        nombre: {
            type: String,
            required: true,
        },
        logo: {
            type: FileSchemaType,
        },
        color: {
            type: String,
        },
        producto_servicio: {
            type: String,
        },
        descripcion_general: {
            type: String,
        },
        prospectos_deseados: {
            type: Number,
        },
        pagina_web: {
            type: String,
        },
        facebook: {
            type: String,
        },
        instagram: {
            type: String,
        },
        url_allowed: {
            type: String,
        },
        usuario_id: {
            type: Schema.Types.ObjectId,
            ref: 'usuarios',
        },
        activo: {
            type: Boolean,
            default: true
        },
        //new
        email_thanks: {
            type: String
        },
        horarios: {},
        telefono: String,
        industria_id: {
            type: Schema.Types.ObjectId,
            ref: 'industrias',
        },
        channel_id:{
            type: String,
        },
    },
    {
        timestamps: true
    }
)

Proyectos.plugin(mongoosePaginator);
Proyectos.plugin(mongoosePaginatorAgregate);


let ProyectosModel = mongoose.model('proyectos', Proyectos) //mongoose.model('usuarios', Usuarios)
ProyectosModel.aggregatePaginate.options = {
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
}
module.exports = ProyectosModel
