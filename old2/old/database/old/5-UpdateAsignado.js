const { Types } = require("mongoose")
const Prospectos = require("../../models/prospectos")

module.exports = {
    title: "Actualiza el campo asignado_a de registros antiguos que no se actualizaron",
    description: "Update Campo asignado_a ",
    seeder: async function () {


        let prospectos = await Prospectos.find({ asignado_a: { $exists: true } })

        console.log('a modificar', prospectos.length)
        let modificados = []
        for (const prospecto of prospectos) {


            /**Si no es un arreglo no pasa nada */

            if (prospecto.asignado_a != null) {

                let asignado_a = prospecto.asignado_a;
                console.log('asignado_a', asignado_a)

                if (typeof (asignado_a) === "object" && !Array.isArray(prospecto.asignado_a))
                    prospecto.asignado_a = [asignado_a]

                modificados.push(prospecto._id)

                prospecto.save()

            }
            console.log('a modificar', modificados)



        }





    }
}