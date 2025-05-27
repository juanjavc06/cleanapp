const { ObjectId } = require('mongoose').Types;
const https = require('https');
const fs = require('fs');
const axios = require('axios');
var FB = require('fb').default;

const mime = require('mime-types');

const Usuarios = require('../../models/usuarios');
const Roles = require('../../models/roles');
const Proyectos = require('../../models/proyectos');
const Estatus = require('../../models/estatus');

const Prospectos = require('../../models/prospectos');

const RedesSociales = require('../../models/redes_sociales');

const Mail = require('../Mail');
const { File, StorageLocations } = require('../File');
const { Automatizacion, EventosList } = require('../Automatizaciones')

FB.options({
    version: process.env.FB_VERSION,
    appId: process.env.FB_APP_ID
});

const storage = './storage/uploads/';

/**
 * @class FacebookController.js
 * @description
 */
module.exports = class FacebookController {


    /**
     * @static
     * @memberof FacebookController
     *
     * @method listRedesSociales
     * @description Obtenemos las lista de redes sociales paginada.
     * */
    static list = async ({ query, user }, response) => {
        console.log('listRedesSociales');


        let pipeline = []

        pipeline.push(
            {
                '$lookup': {
                    'from': 'proyectos',
                    'localField': 'proyecto_id',
                    'foreignField': '_id',
                    'as': 'proyecto_id'
                }
            },
            {
                '$lookup': {
                    'from': 'usuarios',
                    'localField': 'usuario_id',
                    'foreignField': '_id',
                    'as': 'usuario_id'
                }
            },
            {
                '$addFields': {
                    'proyecto_id': {
                        '$arrayElemAt': [
                            '$proyecto_id', 0
                        ]
                    },
                    'usuario_id': {
                        '$arrayElemAt': [
                            '$usuario_id', 0
                        ]
                    }
                }
            }
        )

        RedesSociales.aggregatePaginate(RedesSociales.aggregate(pipeline), {
            page: (query.page == undefined) ? 1 : query.page,
            limit: (query.limit == undefined) ? 10 : query.limit,

        })
            .then(async data => response.send({
                ...data,
                red_social: await RedesSociales.findOne({ proyecto_id: query.proyecto_id })
            }))
            .catch(error => response.status(400).json(error))
    }


    /**
     * @static
     * @memberof FacebookController
     *
     * @method listRedesSociales
     * @description Obtenemos las lista de redes sociales paginada.
     * */
    static get = async ({ query, user, params }, response) => {
        RedesSociales.findOne({ _id: params.red_social_id })
            .then(async redSocial => {


                if (query.avatar && redSocial?.avatar?.name) {
                    // let file = user.avatar
                    // if (file == null) return response.status(400).json('No existe el avatar del usuario.');
                    return response
                        .header("Content-Type", mime.lookup(redSocial.avatar.name))
                        .status(200)
                        .end(await redSocial.avatar.get());
                }


                return response.send(redSocial)
            })
            .catch(error => {

                console.log("e", error);
                return response.status(400).json(error)
            })
    }


    /**
     * @static
     * @memberof FacebookController
     *
     * @method facebook
     * @description Registra o inicia sesion con facebook.
     * */
    static facebookLogin = async ({ body }, response) => {
        console.log('body', body)
        FB.options({ timeout: 6000, accessToken: body.response.accessToken })
        FB.api('/me', 'GET', { "fields": "email,first_name,middle_name,last_name" }, async res => {

            if (res == undefined || res == null) {
                return response.status(400).json({
                    success: false,
                    message: "No está disponible la aplicación de facebook."
                })
            } else if (res.error) {
                return response.status(400).json({
                    success: false,
                    message: "Ha ocurrido un error al procesar su solicitud."
                })
            }

            let usuario = await Usuarios.findOne({
                email: res.email,
            }).populate('rol_id').select('-password')


            if (usuario == null) {
                let rol = await Roles.findOne({ nombre: "Empresa" });
                const usuario = new Usuarios({
                    nombre: ((res.first_name) ? res.first_name : '') + ' ' + ((res.last_name) ? res.last_name : ''),
                    email: res.email,
                    rol_id: rol._id,
                    facebook: body.response
                });
                usuario.save()
                    .then(async usuario => {
                        await usuario.getLongToken()
                        const token = usuario.token();
                        response.header('Access-Control-Allow-Origin', '*');
                        response.header('Access-Control-Expose-Headers', 'Authorization');
                        return response.header('Authorization', token).status(200).json({
                            success: true,
                            message: 'Se ha agregado el usuario exitosamente.',
                            token,
                            status: usuario.status,
                            rol: rol.nombre,
                            option: 1,
                            usuarios: await Usuarios.findOne({ _id: usuario._id }).select('-password').populate('rol_id')
                        })
                    })
                    .catch(error => {
                        console.log('error  AA', error);
                        return response.status(400).json({
                            success: false,
                            // message: ErrorHandler(error, { capitalize: true, humanize: true })
                        })
                    })


                // curl -i -X GET "https://graph.facebook.com/{graph-api-version}/oauth/access_token?  
                // grant_type=fb_exchange_token&          
                // client_id={app-id}&
                // client_secret={app-secret}&
                // fb_exchange_token={your-access-token}" 

            } else {
                let projects = await Proyectos.countDocuments({ usuario_id: usuario._id })
                usuario.facebook = body.response;
                await usuario.save()

                const token = usuario.token();
                try {
                    await usuario.getLongToken()
                } catch (error) {
                    console.log("ERROR", error)
                }
                console.log("SUCCESS")
                // response.header('Access-Control-Allow-Origin', '*');
                response.header('Access-Control-Expose-Headers', 'Authorization');

                console.log("SUCCESS", projects == 0)
                if (projects == 0) {
                    return response.header('Authorization', token).status(200).json({
                        success: true,
                        token: token,
                        status: usuario.status,
                        rol: usuario.rol_id.nombre,
                        option: 1,
                        usuarios: await Usuarios.findOne({ _id: usuario._id }).select('-password').populate('rol_id')
                    })
                }
                console.log("SUCCESS", usuario == 0)
                return response.header('Authorization', token).status(200).json({
                    success: true,
                    token: token,
                    status: usuario.status,
                    rol: usuario.rol_id.nombre,
                    option: 2,
                    usuarios: await Usuarios.findOne({ _id: usuario._id }).select('-password').populate('rol_id')
                })
            }
        });
    };


    /**
     * @static
     * @memberof FacebookController
     *
     * @method facebook
     * @description Actualizamos la lista de páginas para el usuario.  
     * */
    static facebookPages = async ({ body, user }, response) => {

        console.log('body', body)
        console.log('user', user)
        // if (typeof body.response.accessToken != "string" || !(FB)) {
        //     return response.status(400).json({
        //         success: false,
        //         message: "No está disponible la aplicación de facebook."
        //     })
        // }
        user.facebook = body.response;
        await user.save();
        user = await user.getLongToken()

        FB.options({ timeout: 6000, accessToken: user.facebook.accessToken });
        //Obtenemos las cuentas de facebook.
        const facebookPages = await FB.api('/me/accounts', 'GET', { limit: 50 });


        console.log("FacebookPages", facebookPages)
        try {
            console.log("facebookPages.after", facebookPages.paging.cursors.after)
            const facebookPages2 = await FB.api('/me/accounts', 'GET', { 
                after: facebookPages.paging.cursors.after,            
            });
            const facebookPages3 = await FB.api('/me/accounts', 'GET', { 
                before: facebookPages.paging.cursors.before,            
            });
            console.log("facebookPages2", facebookPages2)
            console.log("facebookPages3", facebookPages3)
        } catch (error) {
            console.log("error", error)
        }

        //Si la respuesta es invalida
        if (facebookPages == undefined || facebookPages == null)
            return response.status(400).json("No está disponible la aplicación de facebook.")

        if (facebookPages.error)
            return response.status(400).json("Ha ocurrido un error al procesar su solicitud.")


        let notIn = [];

        //Iteramos la lista de paginas de facebook del usuario, se actualiza en caso de que sea necesario
        if (Array.isArray(facebookPages.data))
            for (let facebookPageData of facebookPages.data) {
                console.log('facebookPageData, ', facebookPageData)
                let facebookPage = await RedesSociales.findOne({ id: facebookPageData.id })

                if (facebookPage == null)
                    facebookPage = new RedesSociales(facebookPageData)
                else
                    facebookPage = await RedesSociales.findOneAndUpdate({ _id: facebookPage._id }, { $set: facebookPageData })

                facebookPage.usuario_id = user._id
                //Eliminamos el avatar anterior
                try {
                    fs.unlinkSync(StorageLocations.RedesSociales.Avatar + '/' + facebookPage.avatar?.file);
                } catch (error) {
                    console.log('Eliminar no existe', error);
                }
                //Actualizamos el avatar
                const facebookProfilePictureData = await FB.api('/' + facebookPageData.id + '/picture', 'GET', { "redirect": "false", height: 600 })
                try {

                    // console.log('facebookProfilePictureData', facebookProfilePictureData.data.url);
                    const response = await axios({
                        method: 'GET',
                        url: facebookProfilePictureData.data.url,
                        responseType: 'arraybuffer',
                    })

                    // console.log('response.headers',response.headers)
                    // console.log('response.data',response.data)
                    const buffer = Buffer.from(response.data)
                    // const mimeType = response.headers['content-type']
                    // const blob = new Blob([buffer], { type: mimeType })
                    facebookPage.avatar = await File.add({
                        buffer,
                        name: facebookPage._id + '.' + mime.extension(response.headers['content-type'])
                    }, {
                        path: StorageLocations.RedesSociales.Avatar,
                        uid: facebookPage._id,
                    })
                } catch (error) {
                    console.log("error", error);
                }
                await facebookPage.save()
            }

        //Eliminamos las páginas de facebook que no son valida ya y no tienen proyecto Y no existe
        // RedesSociales.find({ _id: { $nin: notIn }, usuario_id: user._id })
        //     .then(async facebookPages => {
        //         for (const facebookPage of facebookPages) {
        //             facebookPage.unbindFacebookPage()
        //             if (!(facebookPage.proyecto_id))
        //                 await facebookPage.delete()
        //         }
        //     })




        return response.status(200).json("Lista de Paginas de Facebook Actualizada.")
    }

    /**
     *
     *
     * @static
     * @param {*} { query, user }
     * @param {*} response
     * 
     * @method Obtenemos la lista de proyectos.
     */
    static getFacebookPages = async ({ query, user }, response) => {
        return response.status(200).json({
            success: true,
            message: "Lista de Paginas de Facebook Actualizada.",
            data: await RedesSociales.find({ usuario_id: user._id })
        })
    }


    /**
     *
     *
     * @static
     * @param {request.body} facebookpage_id pagina a la cual se le asginará un proyecto
     * @param {request.body} proyecto_id ID del proycecto a asignar
     * @param {request.unset} unset Si es TRUE, deslinda la página de facebook.
     * @param {*} response
     * 
     * @method setRedesSocialesToProject
     * @description Establecemos una pagina de facebook a un proyecto
     */
    static bindSocialPage = async ({ body, user }, response) => {

        const { proyecto_id, red_social_id } = body

        RedesSociales.findOne({
            _id: red_social_id
        })
            .then(async facebook_page => {


                if (facebook_page == null || !proyecto_id)
                    return response.status(400).send("No existe la red social o el proyecto es invalido")

                try {
                    await facebook_page.unbindFacebookPage()
                } catch (error) {
                    console.log("errpr", error);
                }
                facebook_page.bindFacebookPage()
                    .then(res => {
                        facebook_page.proyecto_id = proyecto_id
                        facebook_page.save()
                            .then(facebook_page => {
                                response.status(200).send("Se vinculó correctamente.")

                            })
                            .catch(e => response.status(400).send("No fue posible eliminar. "))
                    })
                    .catch(e => {

                        console.log('er', e);
                        response.status(400).send("No fue posible vincular.")
                    })

            })
            .catch(error => {
                response.status(400).send("No es posible guardar")
            })
    }


    /**
     *
     *
     * @static
     * @param {request.body} facebookpage_id pagina a la cual se le asginará un proyecto
     * @param {request.body} proyecto_id ID del proycecto a asignar
     * @param {request.unset} unset Si es TRUE, deslinda la página de facebook.
     * @param {*} response
     * 
     * @method setRedesSocialesToProject
     * @description Establecemos una pagina de facebook a un proyecto
     */
    static unbindSocialPage = async ({ body, user }, response) => {

        const { proyecto_id, red_social_id } = body

        RedesSociales.findOne({
            _id: red_social_id
        })
            .then(async facebook_page => {

                facebook_page.proyecto_id = null
                facebook_page.unbindFacebookPage()
                    .then(facebook_page => response.status(200).send("Se vinculó correctamente."))
                    .catch(e => response.status(400).send("No fue posible eliminar. "))

            })
            .catch(error => {
                response.status(400).send("No es posible guardar")
            })
    }



    /**
     *
     *
     * @static
     * @param request.query.proyecto_id Proyecto del cual se obtendrá la pagina.
     * @param {*} response
     * 
     * @method getFacebookPageByProject
     * @description Obtenemos una pagina de facebook
     */
    static getFacebookPageByProject = async ({ query, user }, response) => {
        RedesSociales.findOne({
            proyecto_id: query.proyecto_id,
            usuario_id: user._id
        })
            .then(facebook_page => {
                response.status(200).send({
                    status: true,
                    data: facebook_page
                })
            })
            .catch(error => {
                response.status(400).send({
                    status: false,
                    message: "No es posible guardar"
                })
            })
    }

    /**
     *
     *
     * @static
     * @param 
     * @param {*} response
     * 
     * @method prospectos
     * @description Se ejecuta cuando facebook envia un prospecto.
     */
    static prospectos = async ({ body, query }, res) => {
        const util = require('util')
        if (query['hub.verify_token'] === process.env.FB_APP_ID_SECRET_VALIDATE)
            return res.send(query['hub.challenge'])


        console.log(" X X X body X X X", body)
        if (Array.isArray(body.entry) && body.object === 'page') {
            for (const fb_object of body.entry) {
                for (const change of fb_object.changes) {
                    if (change.field === "leadgen" && typeof change.value === "object") {


                        const { form_id, leadgen_id, created_time, page_id } = change.value

                        let facebookPage = await RedesSociales.findOne({ id: page_id })
                            .populate('usuario_id')
                            .populate('proyecto_id')

                        if (facebookPage == null)
                            return res.status(400).send("No se encontró la pagina de facebook. ¿La pagina si existe?")

                        FB.options({ timeout: 6000, accessToken: facebookPage.access_token })

                        FB.api(`/${change.value.leadgen_id}/`, async function (response) {

                            console.log('guardadndo campos', response)
                            console.log('guardadndo campos', response.error)
                            if (response && !response.error) {
                                console.log("1 -");
                                console.log(util.inspect(facebookPage, { showHidden: false, depth: null, colors: true }))
                                console.log("1 -");
                                console.log(util.inspect(response, { showHidden: false, depth: null, colors: true }))
                                console.log("1 -");
                                let data = {}
                                console.log("1 -");
                                if (Array.isArray(response.field_data))
                                    for (const field of response.field_data) {
                                        let name = field['name']
                                        let values = field['values'][0]
                                        data[name] = values
                                    }
                                console.log("1 -");
                                console.log(util.inspect({ data }, { showHidden: false, depth: null, colors: true }))
                                console.log(" X X X X X ");
                                console.log(" X X X X X ");
                                console.log(" X X X X X ");
                                console.log(" X X X X X ", data);
                                let { nombre, name, telefono, full_name, email, phone_number } = data


                                telefono = phone_number || telefono
                                nombre = full_name || name


                                let estatus = await Estatus.findOne({ proyecto_id: facebookPage?.proyecto_id?._id, tipo: 1 })
                                // console.log("ASIGNANDO CLIENTE")
                                //Asignar A 
                                Prospectos.create({
                                    nombre,
                                    telefono,
                                    email,
                                    fuente: 2,
                                    usuario_id: facebookPage?.usuario_id,
                                    proyecto_id: facebookPage?.proyecto_id?._id,

                                    asignado_a: null,
                                    estatus_id: estatus._id,
                                    fb_leadgen_id: leadgen_id,
                                    fb_form_id: form_id,
                                    red_social_id: facebookPage._id,

                                })
                                    .then(async (prospecto) => {

                                        let pipeline = [
                                            {
                                                $match: {
                                                    $expr: {
                                                        $or: [
                                                            {
                                                                $eq: ["$proyectos_all", true],
                                                            },
                                                            {
                                                                $in: [
                                                                    new ObjectId(facebookPage?.proyecto_id?._id),
                                                                    "$proyectos_permisos",
                                                                ],
                                                            },
                                                        ],
                                                    },
                                                },
                                            },
                                            {
                                                $lookup: {
                                                    from: "roles",
                                                    localField: "rol_id",
                                                    foreignField: "_id",
                                                    as: "rol",
                                                },
                                            },
                                            {
                                                $set: {
                                                    rol: {
                                                        $first: "$rol",
                                                    },
                                                },
                                            },
                                            {
                                                $match: {
                                                    "rol.tipo": 1,
                                                },
                                            },
                                            {
                                                $project: {
                                                    _id: 1,
                                                },
                                            },
                                        ];
                                        const admins = await Usuarios.aggregate(pipeline)

                                        // Notificamos a los administradores sobre el evento
                                        Automatizacion.create()
                                            .agregarEvento(EventosList.NuevoProspecto.Facebook)
                                            .agregarProspecto(prospecto)
                                            // .agregarUsuariosIds(admins.map(o => o._id))
                                            .exec()
                                            .then(e => {
                                                console.log('ejecutado', e);
                                            })
                                            .catch(e => {
                                                console.log('error', e);
                                            })
                                        res.send(prospecto)
                                    })
                                    .catch((error) => {
                                        console.log('error XS', error)
                                        res.send({ success: true, error })
                                    })


                            }
                        });
                    }
                }
            }
        } else {
            return response.status(200).send(query['hub.challenge'])
        }

    };




    /**
     * @static
     * @memberof FacebookController
     *
     * @method facebook
     * @description Registra o inicia sesion con facebook.
    * */
    static getAddAccounts = async ({ body, user }, response) => {
        FB.options({
            version: process.env.FB_VERSION,
            appId: process.env.FB_APP_ID,
            timeout: 6000
        });


        if (user?.facebook?.accessToken)
            return FB.api(`/me`, {
                fields: "adaccounts{account_id,name}",
                access_token: user.facebook.accessToken
            }, function (res) {
                console.log('res', res);
                if (!res || res.error) {
                    return response.status(400).send(res)
                }

                return response.status(200).send(res)
            });
        else return response.status(400).send({
            data: "Error",
            message: "Debe de haber iniciado sesión con facebook."
        })
    }



    /**
     * @static
     * @memberof FacebookController
     *
     * @method facebook
     * @description Registra o inicia sesion con facebook.
    * */
    static getCampaigns = async ({ body, user }, response) => {

        console.log('body.add_account_id:', body);

        FB.options({
            version: process.env.FB_VERSION,
            appId: process.env.FB_APP_ID,
            timeout: 6000,
            accessToken: user?.facebook?.accessToken
        });
        // FB.options({ version: 'v11.0', appId: '359784655002061', timeout: 6000, accessToken: user?.facebook?.accessToken })
        // campaigns?fields=name
        if (user?.facebook?.accessToken)

            return FB.api(`/${body.add_account_id}/campaigns`, {
                fields: "name",
                access_token: user.facebook.accessToken
            }, function (res) {
                console.log('res', res);
                if (!res || res.error) {
                    return response.status(400).send(res)
                }
                return response.status(200).send(res)
            })
        else return response.status(400).send({
            data: "Error",
            message: "Debe de haber iniciado sesión con facebook."
        })
    }


    /**
     * @static
     * @memberof FacebookController
     *
     * @method getForms
     * @description Obtenemos los formularios registrados para las automatizaciones. 
     * 
     * @param query.red_social_id ID de la red social
    * */
    static getForms = async ({ body, query, user }, response) => {

        console.log('query.red_social_id', query);
        RedesSociales.findOne({
            _id: query.red_social_id
        })
            .then(facebook_page => {
                FB.options({ accessToken: facebook_page.access_token })
                return FB.api(`/${facebook_page.id}/leadgen_forms`, {
                    fields: "name",
                    access_token: facebook_page.access_token
                }, function (res) {
                    if (!res || res.error) {
                        return response.status(400).send(res)
                    }
                    return response.status(200).send(res)
                })
            })
            .catch(error => {
                console.log('error', error);
                response.status(400).send({
                    status: false,
                    message: "No es posible guardar"
                })
            })
    }


    /**
     *
     *
     * @static getConversationList
     * @description Obtiene la lista de conversacion de la pagina de facebook
     * @param page_id ID de la pagina de facebook
     * @param limit cantidad de registros a obtener
     * 
     * @return {Array} [{{[messages]},{[participants]},id}]
     */
    static getLastConversation = async (page_id, limit) => {

        //109513984242847 Sauvage
        FB.api(
            `/${page_id}/conversations`,
            'GET',
            { "fields": "messages{message},participants", "limit": limit },
            function (response) {
                // Insert your code here
                console.log('fb api response=>', response)
                let data = [
                    {
                        "messages": {
                            "data": [
                                {
                                    "message": "Preuba",
                                    "id": "m_gkoaY1S4iLwEuVDCXiS1aQaOwMQNODcPk8g2hVwygUdammZrXWocXJ2x2IHge7gf2NKkoED66z1WbXWKtVZEvg"
                                },
                                {
                                    "message": "Hola",
                                    "id": "m_em6mmbDYx4Hov46KAwx2mwaOwMQNODcPk8g2hVwygUcd_NPwpulHeTSVfKG3TFqixdifRU-9NMuC-rieA2muhw"
                                },
                                {
                                    "message": "Mensaje enviado desde https://sauvage.mx/",
                                    "id": "m_kyACQcDea4mx9Vzi4pidEwaOwMQNODcPk8g2hVwygUewXbNNe8H5ZLfgunGyP1LNVc8TyYslpgc7ebv5HzaIqA"
                                },
                                {
                                    "message": "Un invitado usó el plugin de chat para iniciar esta conversación que caducará después de 24 h. Más información",
                                    "id": "m_m2cwn9DsVYNlxr1lWeOeKAaOwMQNODcPk8g2hVwygUeZq2hYU6bnkMb9ZdlEsn-dqMIOrcd-YkOlyKRQrLw7ow"
                                }
                            ],
                            "paging": {
                                "cursors": {
                                    "before": "QVFIUnFCSWlfLUFTZAm9ndkhIRmRwa1JXTVotMEtDYm5kekUwam94cGNGLWtIRXRrN2tSR3hERW4zVU1kYXNLa2hPX0NrOWxZAaFkta1BZAV2RaZADlyYlJIbk5kRDFKdHdzeDNOOXhTMDNTNTllXzZAWYVg0NmFHZA05MV0tvVEd4a3RaVnJq",
                                    "after": "QVFIUkV1TzFUMHJBNWxodkdaREd3ZAmIwMWpHUkk4U3pRa3FzUkdVMDZAlb2pIdDBDWkl6Rmx5UDlidGpIdTNCZAnZAKUW8ycENkUEYxTFdoZA2xJN3dlNTRDU3Qzck5QYWJsb3BsZAm56V09wRENEWDZAKOEdsdmlpbzZAoUi1PRG92eXdFdElB"
                                }
                            }
                        },
                        "participants": {
                            "data": [
                                {
                                    "name": "Invitado 5319",
                                    "email": "104253119417765@facebook.com",
                                    "id": "104253119417765"
                                },
                                {
                                    "name": "Sauvage",
                                    "email": "109513984242847@facebook.com",
                                    "id": "109513984242847"
                                }
                            ]
                        },
                        "id": "t_104253136084430"
                    },
                    {
                        "messages": {
                            "data": [
                                {
                                    "message": "Respondiendo mensaje de testing desde sistema",
                                    "id": "m__HrRr0Yyx9q_EbBXhF42QWg9MlPRk9mUuBrc2WmT0eoFaEt2Ev6VfqirwU0p1rbF_KMoeweAVZbrlfGdZoFwPQ"
                                },
                                {
                                    "message": "Mensaje de Testing, por favor, ignorarlo.",
                                    "id": "m_Vds-J-JFtAVgtIIsAZzSZGg9MlPRk9mUuBrc2WmT0epzDmb3xlsK0kPfMcDj7KgkVD48nA3wzwNM_stT3tlmLw"
                                },
                                {
                                    "message": "Mensaje de Testing, por favor, ignorarlo.",
                                    "id": "m__2PjxE39vyq1paw0EWZTamg9MlPRk9mUuBrc2WmT0eozfVv4mX7-4Ut-UkKH_AhhIDTInrq9d41uDDjDacsUUw"
                                },
                                {
                                    "message": "Mensaje de Testing, por favor, ignorarlo.",
                                    "id": "m_6nRRBlwCEY72WPusqEm9lGg9MlPRk9mUuBrc2WmT0erlVWQzo45w9xy6mNUnb79ouuVZW_Lb5vFk1nQ76Ivppg"
                                },
                                {
                                    "message": "Mensaje enviado desde https://sauvage.mx/",
                                    "id": "m_7oTUHX-gs-OMvJw8YLzc_Gg9MlPRk9mUuBrc2WmT0erwJMC1VN80YagImPuiCh5OazscR4Y_J0Rs3JjZTyfF0A"
                                },
                                {
                                    "message": "Jennifer Llamas usó el plugin de chat para iniciar esta conversación. Más información",
                                    "id": "m_bbqTKz4rip4dSoYtDUkyxmg9MlPRk9mUuBrc2WmT0erP2iUP-KxTQcE1BK0Xu-qGLJ3uOhjCYrrq5JvmoetQVQ"
                                }
                            ],
                            "paging": {
                                "cursors": {
                                    "before": "QVFIUm1XMVZArTVFzeEJtenJjRUlsT2xnUVNxNkphRGdNOFZAXNnpoaTRJbUtVeTFGM0M1QWRaRUx2aHRmRGExZAmtnMDdsWHZAjQ1dCbTRFOG9wOHItb3Y1OFgtUElISjc4dFEyV29LbXl2amJnajVRLVByUGxQZAHYwQmFVVDJqckhkOW5ZA",
                                    "after": "QVFIUlc5WDFDV29mRVVsQS0zdnRHanNpdVZAkMWZAMRjZA5ejl3TDI0UENkQzNvRTd1ckZABRDR3UzJyclFNYkRlN1kyMXV3OW9DRUVFUnI3bGFWR0x4b2JMaHh4UlBlV05JN2dxWklKTGlHcUVIbWk2dTV2dUxkb0E3OFhVV1AySm9SZAlFN"
                                }
                            }
                        },
                        "participants": {
                            "data": [
                                {
                                    "name": "Jennifer Llamas",
                                    "email": "6322852557791308@facebook.com",
                                    "id": "6322852557791308"
                                },
                                {
                                    "name": "Sauvage",
                                    "email": "109513984242847@facebook.com",
                                    "id": "109513984242847"
                                }
                            ]
                        },
                        "id": "t_7203359889679392"
                    }
                ]

                return data
            }
        );
    }

    /**
     * @static
     * @memberof FacebookController
     *
     * @method delete
     * @description Eliminamos y deslindamos la red social. 
     * 
     * @param query.red_social_id ID de la red social
    * */
    static delete = async ({ query }, response) => {
        RedesSociales.findOne({
            _id: query.red_social_id
        })
            .then(facebook_page => {
                FB.options({ accessToken: facebook_page.access_token })
                facebook_page.unbindFacebookPage()
                    .then(x => {
                        facebook_page.delete()
                            .then(() => {
                                response.status(200).send({
                                    status: true,
                                    message: "Eliminado y Deslindando de facebook correctamente."
                                })
                            })
                            .catch(x => {
                                response.status(400).send({
                                    status: false,
                                    message: "No es posible eliminar."
                                })
                            })
                    })
                    .catch(x => {

                        response.status(400).send({
                            status: false,
                            message: "No es posible deslindar de facebook."
                        })
                    })
            })
            .catch(error => {
                console.log('error', error);
                response.status(400).send({
                    status: false,
                    message: "No es posible obtener la red social."
                })
            })



    }

    /**
     * @static
     * @memberof FacebookController
     *
     * @method relation
     * @description Permite deslindar o relacionar la pagina. Al deslindarla, se desactiva el webhook. Al activar, se activa el webhook.
     * 
     * @param query.red_social_id ID de la red social
    * */
    static relation = async ({ body }, response) => {


        RedesSociales.findOne({
            _id: body.red_social_id
        })
            .then(facebook_page => {
                FB.options({ accessToken: facebook_page.access_token })
                if (body.relation === true)
                    facebook_page.bindFacebookPage()
                        .then(x => {
                            response.status(200).send({
                                status: true,
                                message: "Relacionado correctamente."
                            })
                        })
                        .catch(x => {

                            response.status(400).send({
                                status: false,
                                message: "No es posible deslindar de facebook."
                            })
                        })
                else
                    facebook_page.unbindFacebookPage()
                        .then(x => {
                            response.status(200).send({
                                status: false,
                                message: "Desrelacionado correctamente."
                            })
                        })
                        .catch(x => {
                            response.status(400).send({
                                status: false,
                                message: "No es posible deslindar."
                            })
                        })
            })
            .catch(error => {
                console.log('error', error);
                response.status(400).send({
                    status: false,
                    message: "No es posible obtener la red social."
                })
            })
    }


    /**
     * @static
     * @memberof FacebookController
     *
     * @method validate_social
     * @description Permite deslindar o realcionar la pagina. Al deslindarla, se desactiva el webhook. Al activar, se activa el webhook.
     * 
     * @param query.red_social_id ID de la red social
    * */
    static proyecto = async ({ body, query }, response) => {
        RedesSociales.findOne({
            _id: body.red_social_id
        })
            .then(facebook_page => {

                FB.options({ accessToken: facebook_page.access_token })

                if (body.proyecto_id) {
                    Proyectos.findOne({ _id: body.proyecto_id })
                        .then(proyecto => {

                            facebook_page.proyecto_id = proyecto._id;
                            facebook_page.save()
                                .then(facebook_page => {
                                    facebook_page.bindFacebookPage()
                                        .then(() => response.status(200).send({
                                            status: false,
                                            message: "Enlazado Correctamente."
                                        }))
                                        .catch(error => {
                                            return response.status(400).send({
                                                status: false,
                                                message: "No fue posible enalzar."
                                            })
                                        })
                                })
                                .catch(error => {
                                    return response.status(400).send({
                                        status: false,
                                        message: "No fue posible enalzar."
                                    })
                                })


                        })
                        .catch(error => {
                            return response.status(400).send({
                                status: false,
                                message: "No es existe el proyecto."
                            })
                        })
                } else {

                    facebook_page.proyecto_id = null;

                    facebook_page.save()
                        .then(facebook_page => {
                            facebook_page.unbindFacebookPage()
                                .then(() => response.status(200).send({
                                    status: false,
                                    message: "Enlazado Correctamente."
                                }))
                                .catch(error => {
                                    return response.status(400).send({
                                        status: false,
                                        message: "No fue posible enalzar."
                                    })
                                })
                        })
                        .catch(error => {
                            return response.status(400).send({
                                status: false,
                                message: "No fue posible enalzar."
                            })
                        })



                }





                // if (body.relation === true)
                //     facebook_page.bindFacebookPage()
                //         .then(x => {
                //             response.status(200).send({
                //                 status: true,
                //                 message: "Relacionado correctamente."
                //             })
                //         })
                //         .catch(x => {

                // response.status(400).send({
                //     status: false,
                //     message: "No es posible deslindar de facebook."
                // })
                //         })
                // else
                //     facebook_page.unbindFacebookPage()
                //         .then(x => {
                // response.status(200).send({
                //     status: false,
                //     message: "Desrelacionado correctamente."
                // })
                //         })
                //         .catch(x => {
                //             response.status(400).send({
                //                 status: false,
                //                 message: "No es posible deslindar."
                //             })
                //         })
            })
            .catch(error => {
                console.log('error', error);
                response.status(400).send({
                    status: false,
                    message: "No es posible obtener la red social."
                })
            })


        // response.send(query['hub.challenge'])
    }




}



