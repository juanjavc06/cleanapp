const { Types } = require("mongoose")
const Citas = require("../../models/citas")

module.exports = {
    title: "Actualiza el campo asesor_id de registros que no guardaron este campo",
    description: "Update Campo asesor_id ",
    seeder: async function () {


        let citas = await Citas.find({
            $and: [
              { asesor_id: null },
              {
                $expr: {
                  $eq: [{ $year: "$fecha" }, 2023],
                  $eq: [{ $month: "$fecha" }, 10]
                }
              }
            ]
          })

        console.log('a modificar', citas.length)
        let modificados = []
        for (const cita of citas) {
            if (cita.usuario_id != null) {

                let asignado_a = cita.usuario_id;
                console.log('asignado_a', asignado_a)
                cita.asesor_id = asignado_a
                modificados.push(cita._id)
                await cita.save()

            }

        }
        console.log('a modificar', modificados)

    }
}