const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2')
const mongooseAggregatePaginateV2 = require('mongoose-aggregate-paginate-v2')

const crypto = require('crypto')

const { Schema, Types } = mongoose;
const { ObjectId } = Types;

const Correos = new Schema(
    {
        nombre: {
            type: String,
        },
        user: {
            type: String,
        },
        password: {
            iv: String,
            content: String,
            // type: String
        },
        smtp_host: {
            type: String
        },
        port: {
            type: Number
        },
        params: {
            type: Object
        },
        from: {
            type: String
        },
        proyectos_id: [{
            type: ObjectId,
            ref: "proyectos"
        }]
    }, { timestamps: true })

const algorithm = 'aes-256-ctr'
const secretKey = process.env.EMAIL_SECRET_KEY

Correos.methods.encryptPassword = function name(password) {

    const text = password
    // console.log('t', this.password);
    const iv = crypto.randomBytes(16)
    // console.log('secretKey', secretKey);
    const cipher = crypto.createCipheriv(algorithm, secretKey, iv);
    const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()])
    
    this.password = {
        iv: iv.toString('hex'),
        content: encrypted.toString('hex')
    }
}

Correos.methods.descryptPassword = function name() {
    const hash = this.password
    const decipher = crypto.createDecipheriv(algorithm, secretKey, Buffer.from(hash.iv, 'hex'));
    const decrpyted = Buffer.concat([decipher.update(Buffer.from(hash.content, 'hex')), decipher.final()]);
    return decrpyted.toString();
}


Correos.plugin(mongoosePaginate);
Correos.plugin(mongooseAggregatePaginateV2)


let CorreosModel = mongoose.model('correos', Correos)
CorreosModel.aggregatePaginate.options = {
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

module.exports = mongoose.model('emails', Correos);