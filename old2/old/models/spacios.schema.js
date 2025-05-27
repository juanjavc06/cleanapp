const { Schema } = require("mongoose");




const EspacioSchema = new Schema({
    nombre: {
        type: String,
        required: true
    },
    descripcion: { 
        type: String
    },
    usuarios: [
        {
            type: Schema.Types.ObjectId, ref: 'usuarios'
        }
    ],
}, { timestamps: true });



module.exports = mongoose.model('espacios', EspacioSchema);


