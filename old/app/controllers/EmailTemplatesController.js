const mongoose = require('mongoose')


const EmailsTemplates = require('../../models/emails_templates');
const Emails = require('../../models/correos');
const EmailsSended = require('../../models/emails_sended');
const Prospectos = require('../../models/prospectos');
const Mail = require('../Mail');
const EmailsTemplatesImages = require('../../models/emails_templates_images');



const { ObjectId } = mongoose.Types;
/**
 * @class RolesController
 * @description
 */
class EmailTemplatesController {

    add = async ({ body }, response) => EmailsTemplates.create(body)
        .then(async (email) => {
            await EmailsTemplatesImages.updateMany({ _id: { $in: body.emails_templates_images_id } }, { $set: { email_template_id: email._id } })
            await email.save()
            return response.status(200).json(email)
        })
        .catch(error => response.status(400).json({ error }))




    update = async ({ body, params }, response) => {
        EmailsTemplates.findOne({ _id: params._id })
            .then(async emailTemplate => {

                console.log('body', body);

                if (body.proyectos_id) emailTemplate.proyectos_id = body.proyectos_id
                if (body.nombre) emailTemplate.nombre = body.nombre
                if (body.descripcion) emailTemplate.descripcion = body.descripcion;
                if (body.asunto) emailTemplate.asunto = body.asunto
                if (typeof body.activo == "boolean") emailTemplate.activo = body.activo
                if (body.contenido_plano) emailTemplate.contenido_plano = body.contenido_plano
                if (body.contenido_html) emailTemplate.contenido_html = body.contenido_html

                emailTemplate.save()
                    .then((emailTemplate) => response.status(200).json(emailTemplate))
                    .catch(error => response.status(400).json(error))
            })
            .catch(error => {

                console.log("Error ", error);
                response.status(404).json(error)
            })
    }

    delete = async ({ params }, response) => {
        const { _id } = params
        EmailsTemplates.findOneAndDelete({ _id })
            .then(async () => {
                let images = await EmailsTemplatesImages.find({ email_template_id: _id })
                for (const image of images) {
                    await image?.file?.delete()
                    await image?.remove()
                }
                return response.status(200).json('Eliminado')
            })
            .catch((error) => {
                console.log('e', error);
                return response.status(400).json(error)
            });
    };


    get = async (request, response) => {
        let email_template = await EmailsTemplates.findOne({ _id: request.params._id })
            .populate('proyectos_id')
            .lean()

        if (email_template == null)
            return response.status(400).json('No existe el rol.')

        return response.status(200).json({
            ...email_template,
            assets: await EmailsTemplatesImages.find({ email_template_id: email_template._id })
        })
    };

    list = async ({ query }, response) => {

        const { page, limit, search } = query

        let pipeline = [
            {
                '$unset': ["contenido_html"]
            },
            {
                '$lookup': {
                    'from': 'proyectos',
                    'localField': 'proyectos_id',
                    'foreignField': '_id',
                    'as': 'proyectos_id'
                }
            },
        ]
        if (search) {
            let buscar = (search == undefined) ? '.*' : search + '.*'
            pipeline.push({
                '$match': {
                    '$or': [
                        { 'nombre': new RegExp(buscar, "i") },
                    ]
                }
            })
        }

        response.status(200).json(await EmailsTemplates.aggregatePaginate(EmailsTemplates.aggregate(pipeline), {
            page: (page) ? page : 1,
            limit: (limit) ? limit : 10,
            sort: { nombre: 1 },
        }));
    }


    send = async ({ body, user }, response) => {

        const { email_template_id, email_id, prospecto_id } = body
        console.log(' - * - -* -* -* -* -* ', {
            email_template_id, email_id, prospecto_id
        });

        let prospecto = await Prospectos.findOne({ _id: prospecto_id })
        if (prospecto == null)
            return response.status(400).send("No existe el prospecto")

        let emailsTemplate = await EmailsTemplates.findOne({ _id: email_template_id })
        if (emailsTemplate == null)
            return response.status(400).send("No existe el template")

        let email = await Emails.findOne({ _id: email_id })
        if (email == null)
            return response.status(400).send("No existe el correo electronico")

        let sended = await EmailsSended.create({
            email_template_id,
            prospecto_id,
            usuarios_id: user._id,
            email_id: email_id
        })
        console.log(sended);

        let mail = Mail.create({
            user: prospecto?.toObject(),
            attachments: [],
        })
            .loadMail(email)
            .loadTemplate(emailsTemplate, prospecto?.templateEmailFormatValues())

        mail.send()
            .then(e => {
                console.log('error', e);
            })
            .catch(e => {
                console.log('e', e);
            })




    }


}

module.exports = EmailTemplatesController