const nodemailer = require('nodemailer');
const hbs = require('nodemailer-express-handlebars');
// const PDF = require('../PDF')
const path = require('path');
const base32 = require('base32');



const register = function (Handlebars) {

    const helpers = {
        asset: function (asset) {
            console.log(`process.env.HOST + '/' + asset`, process.env.HOST + '/' + asset)
            return process.env.HOST + '/' + asset
        },

        storage: function (asset) {
            return process.env.URL + '/upload/' + asset
        },

        money: function (float) {
            return parseFloat(float).toFixed(2)
        },

        recovery: function (token) {

            // email-${email}/token-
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

        consoleLog: function (value) {
            console.log(value)
        }
    };

    if (Handlebars && typeof Handlebars.registerHelper === "function") {
        // register helpers
        for (var prop in helpers) {
            Handlebars.registerHelper(prop, helpers[prop]);
        }
    } else {
        // just return helpers object if we can't register helpers here
        return helpers;
    }

};

module.exports = class MailCustom {
    

    /**
     * Configuración de las vistas para handlearabrs
     * */

    configOptions = {
        viewEngine: {
            layoutsDir:     path.join(__dirname, '../resources/views/mails/'),
            defaultLayout: 'bienvenido',
            partialsDir:    path.join(__dirname, '../resources/views/mails/'),
            helpers:        register(null)
        },
        viewPath: path.join(__dirname, '../resources/views/mails/'),

    };

    transporter = {
    }


    mailOptions = {
        from: '',
        to: '',
        subject: '',
        template: '',
        context: {}
    };

    /**
     * Creates an instance of Mail.
     */
    constructor({ from, smtp_host, password, email, port, params } = {}) {

        this.transporter = {
            host: smtp_host,
            port,
            ...params,
        }

        if(password && this.transporter.auth){
            this.transporter.auth.pass = password
        }

        this.mailOptions.from = from
        
        this.mailOptions.template = "bienvenido";

        this.mailOptions.context = {
            user: "Manuel Alejandro"
        };

        this.mailOptions.to = "me@iseeyoutech.com";
        this.mailOptions.subject = "test";

        this.mailOptions.alternatives = [];
        this.mailOptions.attachments = [];

        this.transporter = nodemailer.createTransport(this.transporter);

        this.transporter.use('compile', hbs(this.configOptions));

    }

    async send() {

        console.log("------enviar mail--------");
        return this.transporter.sendMail(this.mailOptions);
    }
};