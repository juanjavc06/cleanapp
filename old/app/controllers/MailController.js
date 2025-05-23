const mongoose = require('mongoose')


const nodemailer = require('nodemailer')

const Roles = require('../../models/roles')
const Usuarios = require('../../models/usuarios')
const { modulosPermisos } = require('../Permissions')

const { ObjectId } = mongoose.Types;
/**
 * @class RolesController
 * @description
 */
class RolesController {

    add = async ({ body }, response) => {

    }

    update = async ({ body }, response) => {

    }

    delete = async ({ query }, response) => {

    }

    get = async (request, response) => {

    }

    list = async ({ body }, response) => {

    }


    test = async ({ body }, response) => {



        console.log('body', body);
        return ;

        let transporter = nodemailer.createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            secure: false, // true for 465, false for other ports
            auth: {
                user: account.user, // generated ethereal user
                pass: account.pass  // generated ethereal password
            }
        })


    }

}

module.exports = RolesController;