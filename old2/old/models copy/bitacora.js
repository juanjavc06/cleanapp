const mongoose = require('mongoose')
const { Schema, Types } = mongoose
const { ObjectId } = Types

const mongoosePaginate = require('mongoose-paginate-v2')
const MongooseAggregatePaginateV2 = require('mongoose-aggregate-paginate-v2')


const Bitacora = new Schema({
    accion: {
        type: String,
        enum: [
            'Create',
            'Update',
            'Delete',
            'Login',
            'Password Recovery'
        ],
        required: true
    },
    usuario: {
        type: ObjectId,
        ref: 'usuarios'
    },
    descripcion: {
        type: String,
        required: true
    },
    objecto: {
        type: ObjectId
    },
    error:{
        type: Object
    },
    extra:{
        type: Object
    },
    coleccion: {
        type: String,
        enum: [
            'citas',
            'estatus',
            'prospectos',
            'proyectos',
            'usuarios',
            'roles',
            'password_forgot',
            'correos'
        ],
        required: true
    }

}, { timestamps: true })

Bitacora.plugin(mongoosePaginate);
Bitacora.plugin(MongooseAggregatePaginateV2)


let BitacoraModel = mongoose.model('bitacora', Bitacora);
BitacoraModel.aggregatePaginate.options = {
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
module.exports = BitacoraModel
