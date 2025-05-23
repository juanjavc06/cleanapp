const nodemailer = require('nodemailer');
const hbs = require('nodemailer-express-handlebars')

const handlebars = require("handlebars")
// const hbs = require('');
// const PDF = require('../PDF')
const path = require('path');
const base32 = require('base32');

const register = function (Handlebars) {

    const helpers = {
        asset: function (asset) {
            return process.env.HOST + '/' + asset
        },
        storage: function (asset) {
            return process.env.URL + '/upload/' + asset
        },
        imageProject  : function () {
            return process.env.HOST + '/proyectos/imagen/' + this.proyecto_id
        },
        money: function (float) {
            return parseFloat(float).toFixed(2)
        },
        recovery: function (token) {
            return process.env.URL + `/recovery/${base32.encode(token)}`
        },
        welcome: function (token) {
            return process.env.URL + `/register/${base32.encode(token)}`
        },
        login: function () {
            return process.env.URL + `/login`
        },
        setPassword: function (token) {
            return process.env.URL + `/setPassword/${base32.encode(token)}`
        },
    };

    if (Handlebars && typeof Handlebars.registerHelper === "function") {
        // register helpers
        for (var prop in helpers) {
            Handlebars.registerHelper(prop, helpers[prop]);
        }
        return Handlebars
    } else {
        // just return helpers object if we can't register helpers here
        return helpers;
    }

};

module.exports = class Mail {
    /**
     * Configuración de las vistas para handlearabrs
     * */
    status = null;
    configOptions = {
        viewEngine: {
            layoutsDir: path.join(__dirname, '../resources/views/mails/'),
            defaultLayout: 'bienvenida',
            partialsDir: path.join(__dirname, '../resources/views/mails/'),
            helpers: register(null)
        },
        viewPath: path.join(__dirname, '../resources/views/mails/'),

    }
    transporter = {
        host: 'in-v3.mailjet.com',
        port: 587,
        // secure: true, //ssl
        secureConnection: false, // TLS requires secureConnection to be false
        tls: {
            ciphers: 'SSLv3'
        },

        auth: {
            user: '9bf2e4975ee1a363e84b1f8901828aa1',
            pass: '098ce96812c8a6eebd48ac3ac787670a'
        }
    }

    mailOptions = {
        from: '"Humanistics" <notifications@humanistics.mx>',
        to: '',
        subject: '',
        template: '',
        context: {}
    };

    /**
     * Creates an instance of Mail.
     * @param {*} { subject, template, values, user, attachments = [], from_email = null}
     * 
     * @param {*} subject Asunto del correo
     * @param {*} template Nombre del template a utilizar
     * @param {*} values Valores a sustituir
     * @param {*} user Usuario a enviar el correo electronico
     * @param {*} attachments Arreglo de archivos a enviar
     *
     */
    constructor({ subject,  template, values, user, attachments = [] }) {
        this.configOptions.viewEngine.defaultLayout = template;
        this.mailOptions.template = template;
        this.mailOptions.context = { ...values, user }
        this.mailOptions.to = user.email
        this.mailOptions.subject = subject
        this.mailOptions.alternatives = []
        this.mailOptions.attachments = attachments
    }

    static create (params) {
        return new Mail(params)
    }

    loadMail(mail) {
        this.email_id = mail._id
        let password = mail.descryptPassword()
        let transporter = {
            host: mail.smtp_host, // SMTP host
            port: mail.port, // puerto
            // secure: false, // true para 465, false para otros puertos
            auth: {
                user: mail.user, // usuario del correo
                pass: password  // contraseña del correo
            },
            ...mail.params
        }
        this.transporter = transporter
        return this
    }

    loadTemplate(template, data) {

        // register
        this.data = data
        this.email_template_id = template._id
        this.mailOptions.subject = register(handlebars).compile(template.asunto)(this.data)
        this.mailOptions.text = register(handlebars).compile(template.contenido_plano)(this.data)
        this.mailOptions.html = register(handlebars).compile(template.contenido_html)(this.data)
        this.mailOptions.alternatives = []  
        return this
    }

    async send() {
        this.transporter = nodemailer.createTransport(this.transporter)

        console.log('this.mailOptions.html', !this.mailOptions.html);
        if (!this.mailOptions.html)
            this.transporter.use('compile', hbs(this.configOptions))
            
        
        return this.transporter.sendMail(this.mailOptions)
    }
};