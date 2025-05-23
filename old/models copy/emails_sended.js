const mongoose = require('mongoose');
const { Schema, Types } = mongoose//require('mongoose');
const { ObjectId } = Types

const { FileSchemaType } = require('../app/File')

const mongoosePaginate = require('mongoose-paginate-v2')
const mongooseAggregatePaginateV2 = require('mongoose-aggregate-paginate-v2')


const EmailsTemplates = new Schema({
    email_template_id: {
        type: ObjectId,
        ref: 'emails_templates',
    },
    email_id: {
        type: ObjectId,
        ref: 'emails',
    },
    prospecto_id: {
        type: ObjectId,
        ref: 'prospectos',
    },
    usuarios_id: {
        type: ObjectId,
        ref: 'usuarios',
    },
    automatizacion_id: {
        type: ObjectId,
        ref: 'automatizaciones',
    },
    response: Object
}, { timestamps: true })
// module.exports = mongoose.model('emails_sended', EmailsTemplates);

EmailsTemplates.plugin(mongoosePaginate);
EmailsTemplates.plugin(mongooseAggregatePaginateV2)


let EmailsTemplatesModel = mongoose.model('emails_sended', EmailsTemplates)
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