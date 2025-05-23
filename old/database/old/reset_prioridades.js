const Estatus = require('../../models/estatus')
const Prospectos = require('../../models/prospectos')

module.exports = {
    title: "Actualiza la prioridad de los prospectos",
    description: "Itera sobre los prospectos y actualiza la prioridad",
    seeder: async function () {

        let estatuses = await Estatus.find({})

        for (const estatus of estatuses) {

            let prospectos = await Prospectos.find({ estatus_id: estatus._id }).sort({ createdAt: -1 })

            for (let i = 0; i < prospectos.length; i++) {
                await Prospectos.updateOne({ _id: prospectos[i]._id }, { $set: { prioridad: i } })
            
            }



        }

        console.log("terminado prioridades reiniciados")

    }
}