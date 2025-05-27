const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const MongooseAggregatePaginateV2 = require('mongoose-aggregate-paginate-v2');
const Schema = mongoose.Schema;

const { getSchemaTreePermission } = require("../app/Permissions");
const { ObjectId } = mongoose.Types;


const Roles = new Schema({

	nombre: {
		type: String,
        required: true
	},
    descripcion: {
		type: String,
	},

    /**
     * @description
     *  1 -> Tiene acceso a todos los proyectos
     *  2 -> Tiene acceso a una cantidad limitada de proyectos (debe seleccionarlos por usuario)
     */
    tipo: {
		type: Number,
        default: 1
	},

    editable: {
        type: Boolean,  
        default: true
    },
	permisos: getSchemaTreePermission({
        type: Boolean,
        default: false
    })

}, {
	timestamps: true
})


Roles.plugin(mongoosePaginate);
Roles.plugin(MongooseAggregatePaginateV2)


let RolesModel = mongoose.model('roles', Roles)
RolesModel.aggregatePaginate.options = {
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
module.exports = RolesModel