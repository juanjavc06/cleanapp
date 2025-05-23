const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const mongoosePaginator = require('mongoose-paginate-v2');
const mongoosePaginatorAgregate = require('mongoose-aggregate-paginate-v2');


const { FileSchemaType } = require('../app/File')
const { Types } = mongoose
const { ObjectId } = Types
const Decimal = require('decimal.js');

const FormasContacto = {
    email: {
        type: Boolean,
        default: false
    },
    telefono: {
        type: Boolean,
        default: false
    },
    whatsapp: {
        type: Boolean,
        default: false
    },

}

const Prospectos = new Schema(
    {
        nombre: {
            type: String,
            required: true
        },
        telefono: {
            type: String,
        },
        email: {
            type: String,
        },
        fecha: {
            type: Date,
            default: Date.now
        },

        fecha_solicitada: {
            type: Date,
        },

        // 1 creado en humanistics
        // 2 facebook
        // 3 instagram
        // 4 Formulario
        // 5 Call Center
        // 6 Guardia
        // 7 Referido
        // 8 Whatsapp
        // 9 Ads
        fuente: {
            type: Number,
            default: 1
        },
        descripcion: {
            type: String,
        },
        proyecto_id: {
            type: Schema.Types.ObjectId,
            ref: 'proyectos',
        },
        red_social_id: {
            type: Schema.Types.ObjectId,
            ref: 'redes_sociales',
        },
        usuario_id: {
            type: Schema.Types.ObjectId,
            ref: 'usuarios',
        },
        asignado_a: [{
            type: Schema.Types.ObjectId,
            ref: 'usuarios',
        }],

        estatus_id: {
            type: Schema.Types.ObjectId,
            ref: 'estatus'
        },
        fb_leadgen_id: {
            type: String,
        },
        fb_form_id: {
            type: String
        },

        prioridad: {
            type: Number,
            default: 0
        },
        probabilidad: {
            type: Number,
            default: 0
        },

        contacto: FormasContacto,
        contesto: FormasContacto,
        apartado: {
            type: Boolean,
            default: false
        },
        //new
        visitas: {
            type: Number,
            default: 0
        },
        interes: {
            type: Number,
            default: 0,
            max: 5
        },
        presupuesto: {
            type: Number,
            default: 0
        },
        adjuntos: [FileSchemaType],

        //messagebird id
        whatsapp_id: {
            type: String,
        },
        //messagebird id
        messenger_id: {
            type: String,
        },
        //id de la conversacion de fb
        fb_id_messenger: {
            type: String,
        },

    },
    { timestamps: true }
)

    .pre('save', async function () {

        //Si es nuevo (no tiene orden, ponerlo en primer lugar)
        let prospecto = await this.model("prospectos").findOne({ _id: this._id })
        if (!this.prioridad || (prospecto?.estatus_id != this.estatus_id || prospecto?.prioridad != this.prioridad)) {
            if (prospecto == null) {
                this.prioridad = 0;
                await this.model("prospectos").updateMany({ estatus_id: this.estatus_id }, { $inc: { prioridad: 1 } })
            } else {
                //Debemos quitar el elemento actual de la lista
                await this.model("prospectos").updateMany({ estatus_id: prospecto.estatus_id, prioridad: { $gt: prospecto.prioridad } }, { $inc: { prioridad: -1 } })
                if (this.prioridad != 0)
                    await this.model("prospectos").updateMany({ estatus_id: this.estatus_id, prioridad: { $gte: this.prioridad } }, { $inc: { prioridad: 1 } })
            }
        }
    })



/*
    Estructura de busqueda. 
    
    arreglo de objetos
    [
        {
            key: "Nombre del campo a filtrar",
            value: Valor, o arreglo de valores a buscar (in)
            type: Solo aplica en caso de que sea DATE (por defecto )

        }
    ]
*/
Prospectos.statics.getProspectosPipeline = function (params) {

    if (!params) return []

    let pipeline = []
    let conditions = []
    let filters = {}

    //Iteramos los filtros, ocupamos generar un objeto de arreglos para poder iterarlo despues
    for (let filtro of params) {


        //Si el nombre es un arreglo, quiere decir que el valor se busca en varios campos. Se agregan esos campos
        if (Array.isArray(filtro?.key)) {
            for (const item of filtro.name) {
                if (!filters[item])
                    filters[item] = []

                filters[item].push(filtro?._id)
            }
        } else if (filtro.fechas) {
            conditions.push(
                {
                    fecha: { $gte: new Date(filtro.fechas[0]) }
                }, {
                fecha: { $lte: new Date(filtro.fechas[1]) }
            }
            )

        } else {
            //Si no, se agrega diretamente.

            if (!filters[filtro.name])
                filters[filtro.name] = []

            filters[filtro.name].push(filtro?._id)
        }
    }

    //Despues, iteramos los valores para poder filtrar de manera uniforme.
    for (const [key, value] of Object.entries(filters)) {
        let match = {}

        if (value.includes(false)) {
            match[key] = { '$ne': null }
        } else {
            match[key] = { '$in': value.map(e => new ObjectId(e)) }
        }

        conditions.push(match)
    }
    pipeline.push({
        '$match': {
            '$and': conditions
        }
    })

    return pipeline

}


Prospectos.methods.eliminar = async function () {
    await this.model("prospectos").findOneAndDelete({ _id: this._id })
    return this.model("prospectos").updateMany({ estatus_id: this.estatus_id, prioridad: { $gt: parseInt(this.prioridad) }, _id: { $ne: this.estatus_id } }, { $inc: { prioridad: -1 } })
}

/**
 * 
 * @param {*} contacto 
 * @param {*} contesto 
 * @param {*} interes 
 * @param {*} apartado 
 * @param {*} visitas 
 * @param {*} presupuesto 
 * @returns probabilidad
 */
Prospectos.methods.ScoreLead = async function (contacto, contesto, interes, apartado, visitas, presupuesto) {

    console.log('--- calculo score lead---')
    console.log('contacto', contacto)
    console.log('contesto', contesto)
    console.log('apartado', apartado)
    console.log('visitas', visitas)
    console.log('presupuesto', presupuesto)

    let probabilidad = 0;
    let acumulador = 0;
    let visita = await this.model('citas').getLastVisita(this._id)
    console.log('tiene visita?',visita) 

    acumulador += Object?.values(contacto)?.filter(value => value === true).length;
    acumulador += Object?.values(contesto)?.filter(value => value === true).length;
    acumulador += Number(interes)

    //si no asiste se omite del calculo
    if (visita  && visita.asistio) {
        acumulador += Number(visitas)
    }
    acumulador += apartado ? 1 : 0

    probabilidad = Decimal(acumulador).div(32).mul(100);

    if (presupuesto)
        probabilidad = Decimal(probabilidad).add(50);

    probabilidad = probabilidad.round().toNumber()

    console.log('--- probabilidad---')
    console.log(probabilidad)

    return probabilidad

}
Prospectos.methods.templateEmailFormatValues = function () {
    return {
        prospecto_nombre: (this.nombre || ''),
        prospecto_email: (this.email || ''),
        prospecto_telefono: (this.telefono || ''),

        estatus_nombre: (this?.estatus_id?.nombre || ''),
        estatus_color: (this?.estatus_id?.color || ''),

        asesor_nombre: (this?.asignado_a?.nombre || ''),

        proyecto_nombre: (this?.proyecto_id?.nombre || ''),
        proyecto_color: (this?.proyecto_id?.color || ''),

        proyecto_id: (String(this?.proyecto_id?._id) || ''),
    }
}


Prospectos.plugin(mongoosePaginator);
Prospectos.plugin(mongoosePaginatorAgregate);

let ProspectosModel = mongoose.model('prospectos', Prospectos);

ProspectosModel.aggregatePaginate.options = {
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
module.exports = ProspectosModel
