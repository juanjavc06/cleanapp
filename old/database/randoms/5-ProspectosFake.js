const moment = require('moment');
const Prospectos = require('../../models/prospectos');
const Proyectos = require('../../models/proyectos');
const Estatus = require('../../models/estatus');

module.exports = {
    title: "Genera prospectos",
    description: "Genera prospectos de prueba pero requiere de proyectos con estatus existentes",
    seeder: async function () {

        let proyectos = await Proyectos.find({})
        if(proyectos.length < 1) {
            console.log("No hay proyectos para crear registros")
            return
        }

        for (let pidx = 0; pidx < proyectos.length; pidx++){
            let proyecto = proyectos[pidx]
            let estatus = await Estatus.findOne({proyecto_id: proyecto._id, tipo: 1})
            if(!estatus) continue

            let prospecto = new Prospectos({
                nombre: `Prospecto de prueba ${pidx + 1}`,
                telefono: '52664246324'+pidx ,
                email: `prospecto${pidx}@email.com`,
                fecha: moment(),
                fuente: Math.floor(Math.random() * 7) + 1,
                proyecto_id: proyecto._id,
                estatus_id: estatus._id,
                usuario_id: estatus.usuario_id,
                asignado_a: estatus.usuario_id
            })
            await prospecto.save()
        }

        console.log("Prospectos Creados")

    }
}
