const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const MongooseAggregatePaginateV2 = require('mongoose-aggregate-paginate-v2');
const Schema = mongoose.Schema;

const { getSchemaTreePermission } = require("../config/permissions");
const { ObjectId } = mongoose.Types;


const Roles = new Schema({

	nombre: {
		type: String,
        required: true
	},
    descripcion: {
		type: String,
	},
    editable: {
        type: Boolean, 
        default: true
    },
    // 1 - Dueño
    // 2 - Admin
    tipo: {
        type: Number,
        default: 2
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

// module.exports = mongoose.model('roles', Roles);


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