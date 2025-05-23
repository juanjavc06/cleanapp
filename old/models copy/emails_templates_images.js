const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const { FileSchemaType } = require('../app/File');

const EmailsTemplatesImages = new Schema({

    email_template_id: {
        type: Schema.Types.ObjectId,
        ref: 'proyectos',
    },

    file: FileSchemaType

}, { timestamps: true })

module.exports = mongoose.model('emails_templates_images', EmailsTemplatesImages);