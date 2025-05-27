const mongoose = require('mongoose')


const nodemailer = require('nodemailer')
const mime = require('mime')


const EmailsTemplatesImages = require('../../models/emails_templates_images')
const { File, StorageLocations } = require('../../app/File')

/**
 * @class RolesController
 * @description
 */
class RolesController {

    add = async ({ body, files }, response) => {

        console.log('body', body);
        const generateURLImage = (_id) => process.env.HOST + '/email-templates-images/' + _id
        
        files = Array.isArray(files['file[]']) ? files['file[]'] : [files['file[]']]
        files = await Promise.all(files.map(async e => {
            let fileContent = { file: await File.add(e, { path: StorageLocations.EmailsTemplates.Images }) }
            if (body.email_template_id)
                fileContent.email_template_id = body.email_template_id
            return fileContent
        }))
        console.log('FILES', files);
        EmailsTemplatesImages.insertMany(files)
            .then(e => {
                response.status(200).send({
                    data: 
                    e.map(e => {
                        e = e.toObject()
                        return {
                            ...e,
                            ...e.file,
                            file: e.file,
                            src: generateURLImage(e._id)
                        }
                    })
                })
            })
            .catch(e => {
                console.log('e', e);
                response.status(400).send(e)
            })
    }

    delete = async ({ params }, response) => {
        EmailsTemplatesImages.findOne({ _id: params._id })
            .then(async image => {
                image.file.delete()
                await EmailsTemplatesImages.deleteOne({ _id: params._id })
                response.status(200).send("Eliminada")
            })
            .catch(e => {
                console.log('e', e)
                return response.status(400).json('No existe la imagen');
            })
    }

    get = async ({ params }, response) => {
        EmailsTemplatesImages.findOne({ _id: params._id })
            .then(async image => {
                let file = image.file
                return response
                    .header("Content-Type", mime.getType(file))
                    .status(200)
                    .end(await(new File(file)).get());
            })
            .catch(e => {
                console.log('e', e)
                return response.status(400).json('No existe la imagen');
            })
    }
}

module.exports = RolesController;