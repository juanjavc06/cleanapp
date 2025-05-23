const mongoose = require('mongoose')

const Automatizaciones = require('../models/automatizaciones')
const Prospectos = require('../models/prospectos')
const Usuarios = require('../models/usuarios')
const EmailsTemplates = require('../models/emails_templates')
const EmailsSended = require('../models/emails_sended');
const Emails = require('../models/correos')

const RedesSociales = require('../models/redes_sociales')
const Proyectos = require('../models/proyectos')
const MessagesMB = require('./Messages/MessagesController')


const Mail = require('./Mail')
const { Types } = mongoose
const { ObjectId } = Types

let tipos = [
    {
        name: "asesor",
        title: "al asesor del prospecto",
        description: "La acción se ejecuta para los asesores relacionados a los prospectos",
        collection: "usuarios"
    },
    {
        name: "prospectos",
        title: "a los prospectos involucrados",
        description: "",
        collection: "prospectos"
    },
    // {
    //     name: "all",
    //     title: "a todos los prospectos y asesores",
    //     description: "El correo se enviará a todos tanto asesores como prospectos",
    //     collection: ""
    // },
]

let eventos = [
    {
        name: "nuevo-prospecto",
        title: "Al crear un Prospecto",
        description: "Cuando se crea un nuevo prospecto",
        types: [
            {
                name: "facebook",
                title: " desde Facebook",
                description: "Cuando se crea un nuevo prospecto de facebook",

            },
            {
                name: "whatsapp",
                title: " desde Whatsapp",
                description: "Cuando se crea un nuevo prospecto de whatsapp",

            },
            {
                name: "instagram",
                title: "desde Instagram",
                description: "Cuando se crea un nuevo prospecto de instagram",
                disabled: true
            },
            {
                name: "Humanistics",
                title: " desde Humanistics",
                description: "Cuando se crea un nuevo prospecto de Humanistics",
            }
        ]
    },
    {
        name: "agenda-cita",
        title: "Al agendar una Cita",
        description: "Cuando se agenda una cita"
    },
    {
        name: "recordatorio-cita",
        title: "Al recordar la cita",
        description: "Cuando se envia un recordatorio de cita",
        disabled: true
    }
]

let acciones = [
    {
        name: "correo-electronico",
        title: "Enviar correo electronico",
        types: tipos.map(e => ({ ...e, tipo: 'email' }))
    },
    {
        name: "whatsapp",
        title: "Enviar mensaje de whatsapp",
        // alt: "WhatsApp",
        types: tipos.map(e => ({ ...e, tipo: 'whatsapp' })),
        disabled: true
    },
    {
        name: "facebook-messenger",
        title: "Enviar mensaje de Facebook Messenger",
        types: tipos.map(e => ({ ...e, tipo: 'messenger' })),
        disabled: true
    },
    {
        name: "asignar-vendedor",
        title: "Asignar al vendedor",
        types: [
            {
                name: "menos-prospectos",
                title: "con menos prospectos",
                description: "Asigna un vendedor con menos prospectos",
                tipo: 'asign',
                collection: "prospectos"
            },
            {
                name: "aleatorio",
                title: "de forma aleatoria",
                description: "Asigna un vendedor aleatorio",
                tipo: 'asign',
                collection: "prospectos"
            }
        ]
    }

]


let formatObjectFinder = (list, parent = null) => {
    let listData = {}
    list.forEach(elem => {
        let name = elem.name.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('')
        let value = parent ? parent.name + "/" + elem.name : elem.name

        listData[name] = value
        if (elem.types) {
            listData[name] = formatObjectFinder(elem.types, elem)
        }
    })
    return listData
}

const fs = require('fs')

if (!fs.existsSync('./lists'))
    fs.mkdirSync('./lists')

fs.writeFileSync("./lists/eventos.json", JSON.stringify(formatObjectFinder(eventos), null, 5));
fs.writeFileSync("./lists/acciones.json", JSON.stringify(formatObjectFinder(acciones), null, 5));
class Automatizacion {

    query = [

    ]
    automatizaciones = []
    prospectos_ids = []

    constructor(evento) {
        if (evento)
            this.agregarEvento(evento)
    }

    static create(evento) {
        let automatizacion = new Automatizacion(evento)
        return automatizacion
    }

    agregarEvento(event = "") {
        this.query.push({
            $match: {
                'eventos.evento': event
            }
        })
        return this
    }

    agregarProyecto(_id) {
        //Traeme todos las automatizaciones de indole global (sin proyectos) y todas las que coincidan.
        this.query.push(
            {
                $match: {
                    $expr: {
                        $or: [
                            { $gte: [{ $size: "$proyectos_id" }, 0] },
                            { $in: ["$proyectos_id", new ObjectId(_id)] }
                        ]
                    }
                }
            }
        )
        return this
    }

    agregarProspectosIds(_ids) {
        //Agregamos el arreglo de prospectos en caso de que aplique
        if (Array.isArray(_ids))
            this.prospectos_ids = [...this.prospectos_ids, ..._ids.map(_id => new ObjectId(_id))]
        else
            this.prospectos_ids.push(ObjectId(_ids))
        return this
    }

    /**
     * @depreciated 
     * @description En desuso, pero por si se ocupa */
    // agregarUsuariosIds(_ids) {
    //     if (Array.isArray(_ids))
    //         this.usuarios_ids = [...this.usuarios_ids, ..._ids.map(_id => new ObjectId(_id))]
    //     else
    //         this.usuarios_ids.push(new ObjectId(_ids))
    //     return this 
    // }

    agregarProspecto(prospecto) {
        this.prospectos_ids.push(new ObjectId(prospecto._id))
        this.agregarProyecto(new ObjectId(prospecto.proyecto_id))
        return this
    }

    async builder() {
        if (this.query.length == 0)
            throw "Debe indicar un mininimo de eventos a buscar"

        this.query.push(
            {
                '$unwind': '$acciones'
            },
            {
                '$addFields': {
                    'orden': {
                        '$switch': {
                            'branches': [
                                {
                                    'case': {
                                        '$eq': [
                                            '$acciones.tipo', 'asign'
                                        ]
                                    },
                                    'then': 1
                                }
                            ],
                            'default': 2
                        }
                    }
                }
            },
            {
                '$sort': {
                    'orden': 1
                }
            },
            {
                '$group': {
                    '_id': '$_id',
                    'acciones': {
                        '$push': '$acciones'
                    },
                    'element': {
                        '$first': '$$ROOT'
                    }
                }
            },
            {
                '$replaceRoot': {
                    'newRoot': {
                        '$mergeObjects': [
                            '$element', {
                                'acciones': '$acciones'
                            }
                        ]
                    }
                }
            }
        )
        this.automatizaciones = await Automatizaciones.aggregate(this.query)
        return this
    }

    async exec(event) {
        await this.builder()
        let prospectos = await Prospectos.find({ _id: { $in: this.prospectos_ids } })
            .populate('asignado_a')
            .populate('proyecto_id')
            .populate('estatus_id')

        for (const automatizacion of this.automatizaciones) {
            console.log(`Ejecutando automatizacion con id: ${automatizacion._id}`)
            for (const { accion, collection, tipo, email_template_id, email_id } of automatizacion.acciones) {

                for (let index = 0; index < prospectos.length; index++) {
                    const element = prospectos[index];

                    if (tipo == "email") {
                        if (!element.email) {
                            console.log('no tiene un email asociado')
                            continue
                        };
                        let emailTemplate = await EmailsTemplates.findById(email_template_id)
                        let email = await Emails.findById(email_id)

                        let mail = Mail.create({
                            user: (collection == "usuarios") ? (asesor?.toObject() || {}) : element.toObject(),
                            attachments: [],
                        })
                            .loadMail(email)
                            .loadTemplate(emailTemplate, element.templateEmailFormatValues())

                        try {
                            await mail.send()
                            await EmailsSended.create({
                                email_template_id: emailTemplate._id,
                                prospecto_id: (collection == "prospectos") ? element._id : undefined,
                                usuarios_id: (collection == "usuarios") ? element._id : undefined,
                                automatizacion_id: automatizacion._id,
                            })
                            console.log(`Correo enviado a ${element.email} de manera exitosa`)
                        } catch (error) {
                            console.log('error de envio', error);
                        }

                    } else if (tipo == "whatsapp") {
                        if (element.telefono) {

                            let proyecto = await Proyectos.findOne({ _id: element.proyecto_id })
                            let telefono = element.telefono.replace(/\s/g, "");
                            console.log(' element.whatsapp_id', element.whatsapp_id)
                            console.log(' element.to', telefono)
                   
                            if (!proyecto.channel_id) {
                                console.log('no hay un canal asociado')
                                continue;
                            }
                            let params = {
                                'platform': 'whatsapp',
                                'to': telefono,
                                'from': '+525578886816',
                                'type': 'text',
                                'content': {
                                    'text': '¡Gracias por contarnos!,este es un mensaje automático.En un momento se pondrá en contacto con usted un asesor. '
                                }
                            }
                            let res = await MessagesMB.reply(element.whatsapp_id,params)
                            console.log('res whatsapp',res)
                            if ((res.status >= 200 && res.status < 400) || res.status == 'active' || res.status == "accepted") {
                                await Prospectos.updateOne({ _id: element._id }, { $set: { whatsapp_id: res.id, 'contacto.whatsapp': true } })
                            }
                        }
                    } else if (tipo == "messenger") {
                        let proyecto = await Proyectos.findOne({ _id: element.proyecto_id }) //.populate('proyecto_id')
                        // if (!red_social) {
                        //     console.log('no hay una red social ligada')
                        //     continue;
                        // }

                        if (!proyecto?.channel_id) {
                            console.log('no hay un canal asociado')
                            continue;
                        }
                        let params = {
                            "platform": "facebook",
                            "to": element.fb_id_messenger,// "6322852557791308",//prospecto
                            // "from": red_social.id,//"109513984242847",//proyecto
                            'type': 'text',
                            'content': {
                                'text': '¡Gracias por contarnos!,este es un mensaje automático.En un momento se pondra en contacto con usted un asesor. '
                            },
                            "channelId": proyecto.channel_id,
                        }
                        let res = await MessagesMB.reply(element.messenger_id,params);
                        console.log('res messenger',res)

                        if ((res.status >= 200 && res.status < 400) || res.status == 'active' || res.status == "accepted") {
                            await Prospectos.updateOne({ _id: element._id }, { $set: { messenger_id: res.id } })
                        }
                    } else if (tipo == "asign") { //Si se debe de asignar y no hay 
                        console.log("ASIGN");
                        //Las asignaciones siempre se deben de ejecutar primero que el resto de automatizaciones, por eso el ajuste del filtro
                        //Una vez asignada, se ejecutaran el resto de automatizaciones y si hay alguna con envio de algun correo, pues ese correo
                        //Le llegará al asesor. Pero para que le llegue, la asignacion se debe de ejecutar perimero, de otro modo no habrá
                        //un asesor a quien enviarle

                        //Buscamos todos los vendedores
                        let asesores = [
                            {
                                '$lookup': {
                                    'from': 'roles',
                                    'localField': 'rol_id',
                                    'foreignField': '_id',
                                    'as': 'rol_id'
                                }
                            },
                            {
                                '$unwind': '$rol_id'
                            },
                            {
                                '$match': {
                                    'rol_id.tipo': 2,
                                    'activo': true
                                }
                            },
                            {
                                '$lookup': {
                                    'from': 'prospectos',
                                    'localField': '_id',
                                    'foreignField': 'asignado_a',
                                    'as': 'asignado_a'
                                }
                            },
                            {
                                '$addFields': {
                                    'asignado_a': {
                                        '$size': '$asignado_a'
                                    }
                                }
                            },
                        ]

                        //Si es aleatorio, se asignará un asesor aleatorio, de otro modo, se asignará el asesor con menos prospectos.
                        let asesor
                        if (accion.match(/aleatorio/)) {
                            asesores = await Usuarios.aggregate(asesores)
                            asesor = asesores[Math.floor(Math.random() * asesores.length)]
                        } else {
                            //ordenar por el que tenga menos prospectos asignados
                            asesores = await Usuarios.aggregate([...asesores, { $sort: { asignado_a: 1 } }])
                            asesor = asesores[0]
                        }
                        //Se actualiza el asesor y se sobrescribe para que pueda se utilizado por otras automatizaciones
                        await Prospectos.updateOne({ _id: element._id }, { $set: { asignado_a: [asesor._id] } })
                        prospectos[index] = await Prospectos.findOne({ _id: element._id })
                            .populate('asignado_a')
                            .populate('proyecto_id')
                            .populate('estatus_id')
                    }
                }
            }
        }
        return this
    }
}



module.exports = {
    Automatizacion,
    acciones,
    eventos,
    EventosList: require('../lists/eventos.json'),
    AccionesList: require('../lists/acciones.json'),
}