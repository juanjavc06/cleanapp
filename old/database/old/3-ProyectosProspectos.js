const moment = require('moment');
const Proyectos = require('../../models/proyectos')
const Prospectos = require('../../models/prospectos')
const Estatus = require('../../models/estatus')

const getColor = () => {
    let hex = () => {
        let res = Math.floor(Math.random() * 256).toString(16)
        if (res.length !== 2) res = `0${res}`
        return res
    }
    return `#${hex()}${hex()}${hex()}`
}

module.exports = {
    title: "Actualiza los proyectos",
    description: "",
    seeder: async function () {
        let prospectos = await Prospectos.aggregate([
            {
                '$lookup': {
                    'from': 'proyectos',
                    'localField': 'proyecto_id',
                    'foreignField': '_id',
                    'as': 'proyectos_id'
                }
            },
            {
                '$addFields': {
                    's': {
                        '$size': '$proyectos_id'
                    }
                }
            },
            {
                '$match': {
                    's': {
                        '$eq': 0
                    }
                }
            }
        ])


        for (const prospecto of prospectos) {

            // console.log('prospecto', prospecto);
            let estatus = await Estatus.findOne({ _id: prospecto.estatus_id })
            console.log('estatus', estatus);

            //si tiene un estatus asignado
            if (estatus != null)
                await Prospectos.updateMany({ _id: prospecto._id }, { $set: { proyecto_id: estatus.proyecto_id } })
        }
    }
}
