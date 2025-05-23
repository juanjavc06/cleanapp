const mongoose = require('mongoose')
const EmailsSended = require('../../models/emails_sended');

const { ObjectId } = mongoose.Types;

module.exports = class EmailHistorial {

    list = async ({ query, user }, response) => {
        let history = await EmailsSended.paginate({}, {
            page: (query.page) ? 1 : query.page,
            limit: (query.limit) ? 10 : query.limit,
            populate: ['email_template_id', 'email_id', 'prospecto_id', 'automatizacion_id', 'usuarios_id'],
            select: [ '-email_id.password', '-usuarios_id.password','-usuarios_id.facebook','-email_id.password', ],
            sort: { acreedor: 1 },
        })
        response.status(200).json(history)
    }
}

