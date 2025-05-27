const mongoose = require('mongoose');
const Schema = mongoose.Schema;
// const Validator = require('./Validators/EstatusValidator');

const Citas = new Schema({
    
    prospecto_id: {
        type: Schema.Types.ObjectId,
        ref: 'prospectos',
    },
	nombre: {
        type: String,
    },
    key: {
        type: String
    },
    value: {
        type: String,
        required: true,
    },
}, { timestamps: true })
module.exports = mongoose.model('citas', Citas);