import mongoose, { Schema } from 'mongoose';
// import Schema from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2'
import mongoosePaginateAggregate from 'mongoose-aggregate-paginate-v2'

const SessionSchema = new Schema({   
    usuario_id: {
        type: Schema.Types.ObjectId,
        require: true,
        ref: 'usuarios'
    },
    vencimiento: {
        type: Date,
        required: true
    },
    keep_session: {
        type: Boolean, 
        default: false
    },
    status: {
        type: Boolean, 
        default: true
    },
    ip: {
        type: String, 
        default: true
    },
    
}, {
    timestamps: true
})

// SessionSchema.plugin(mongoosePaginate);
// SessionSchema.plugin(mongoosePaginateAggregate)


module.exports = mongoose.model('sessions', SessionSchema);