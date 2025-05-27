const { Types } = require("mongoose")
const fs = require("fs")
const Prospectos = require("../../models/prospectos")
const ProspectoActualizaciones = require("../../models/prospecto_actualizaciones")
// const Prospectos = require("../../models/pros")

module.exports = {
    title: "Actualiza los estatus y los prospectos",
    description: "Genera Usuario Admin",
    seeder: async function () {

        const p = [
            //Arcos
            '64863353090f3168368633fe',

            //Maria Nunez
            '6485dda7090f3168368549a3',

            //Benjamin
            '648613b4090f316836859ef3',

            //Itzel
            '6487d767ea0676e4f472ebce'
        ]

        await Prospectos.deleteMany({
            _id: {
                $nin: p
            }
        })


        await ProspectoActualizaciones.deleteMany({
            prospecto_id: {
                $nin: p
            }
        })


    }
}