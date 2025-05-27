const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const { FileSchemaType } = require('../app/File');

const mongoosePaginate = require('mongoose-paginate-v2')
const mongooseAggregatePaginateV2 = require('mongoose-aggregate-paginate-v2')

const EmailsTemplates = new Schema({
    proyectos_id: [
        {
            type: Schema.Types.ObjectId,
            ref: 'proyectos',
        }
    ],
    nombre: {
        type: String,
        required: true,
    },
    descripcion: {
        type: String,
    },
    asunto: {
        type: String,
    },
    contenido_plano: {
        type: String,
    },
    contenido_html: String,//FileSchemaType,
    files: {
        key: String,
        file: FileSchemaType
    },
    activo: {
        type: Boolean,
        default: true
    },
}, { timestamps: true })
// module.exports = mongoose.model('emails_templates', EmailsTemplates);

// let EmailsTemplatesModel = mongoose.model('emails_templates', EmailsTemplates)
EmailsTemplates.plugin(mongoosePaginate);
EmailsTemplates.plugin(mongooseAggregatePaginateV2)


let EmailsTemplatesModel = mongoose.model('emails_templates', EmailsTemplates)
EmailsTemplatesModel.aggregatePaginate.options = {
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
module.exports = EmailsTemplatesModel