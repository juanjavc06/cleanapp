const { Types } = require("mongoose")
const Prospectos = require("../../models/prospectos")
const ProspectoActualizaciones = require("../../models/prospecto_actualizaciones")

const fs = require('fs');
const csv = require('csv-parser');
const moment = require('moment');
const ProspectosActualizacionesModel = require("../../models/prospecto_actualizaciones");
const BitacoraModel = require("../../models/bitacora");


// const Prospectos = require("../data/")
async function CreateProspecto(body) {

    let prospecto = new Prospectos(body);

    prospecto.contesto.whatsapp = false;
    prospecto.contesto.telefono = false;
    prospecto.contesto.email = false;

    prospecto.contacto.whatsapp = false
    prospecto.contacto.telefono = false
    prospecto.contacto.email = false

    prospecto.probabilidad = 0
    await prospecto.save()
        .then(async prospecto => {
            await ProspectosActualizacionesModel.create({
                prospecto_id: prospecto._id,
                entrada: `Se ha creado el prospecto`
            })
            await BitacoraModel.create({
                accion: 'Create',
                objecto: prospecto._id,
                coleccion: 'prospectos',
                descripcion: `Se creó el prospecto`
            })
            console.log("TES TES");
        })
        .catch(error => {
            console.log('error', error)
        })

}


async function GetRegisters(elem) {

    return new Promise(function (resolve, reject) {
        const resultados = []
        fs.createReadStream('./database/data/' + elem + '.csv')
            .pipe(csv())
            .on('data', (data) => resultados.push(data))
            .on('end', () => {
                // console.log(resultados);
                resolve(resultados)
                // Aquí puedes manipular el array de objetos `resultados` como lo necesites
            });

    })

}




module.exports = {
    title: "",
    description: "Genera Usuario Admin",
    seeder: async function () {

        /*

            email "av@iseeyoutech.com"
            estatus_id "61609264dc7493ee7e18d45d"
            fecha "2024-04-15T23:59:42.568Z"
            fuente 1
            nombre "PRUEBA"
            proyecto_id "61609264dc7493ee7e18d459"
            telefono "+525537752973"

            'Fecha de creación': '12/4/24, 10:11 AM',
            'Nombre: 'Alejandro Lane',
            'Correo electrónico': 'pjjjfloresv818@gmail.com',
            'Teléfono': '+525537752973',
            'Origen: 'Pagada',
            'Formulario: 'EtoileVolume23',
            'Canal: 'Correo electrónico',
            'Etapa: 'Registrado',
            'Propietario: 'Unassigned',
            'Etiquetas: ''
        */
        let resultadosEtoile = await GetRegisters("etoile")
        let resultadosSauvage = await GetRegisters("sauvage")
        let resultadosISY = await GetRegisters("isy")
        let listItems = [
            {
                proyecto_id: "63894a5636ddcb59f79ed624",
                estatus_id: "63894a5636ddcb59f79ed628",
                resultados: resultadosEtoile
            },
            {

                /*
                email "alberto.virrey@outlook.com"
                estatus_id "6160f45b00347df7d034b880"
                fecha "2024-04-16T00:33:04.965Z"
                fuente 1
                nombre "Juan Alberto"
                proyecto_id "6160f45b00347df7d034b87d"
                telefono "+526647947439"*/
                proyecto_id: "6160f45b00347df7d034b87d",
                estatus_id: "6160f45b00347df7d034b880",
                resultados: resultadosSauvage
            },
            {
                /*                
                    email "alberto.virrey@outlook.com"
                    estatus_id "620c2bea1e92e49f680247a9"
                    fecha "2024-04-16T00:31:06.627Z"
                    fuente 1
                    nombre "Juan Alberto"
                    proyecto_id "620c2bea1e92e49f680247a6"
                    telefono "+526647947439"
                */
                proyecto_id: "620c2bea1e92e49f680247a6",
                estatus_id: "620c2bea1e92e49f680247a9",
                resultados: resultadosISY
            },
        ]


        /*
            email "av@iseeyoutech.com"
            estatus_id "61609264dc7493ee7e18d45d"
            fecha "2024-04-15T23:59:42.568Z"
            fuente 1
            nombre "PRUEBA"
            proyecto_id "61609264dc7493ee7e18d459"
            telefono "+525537752973"
        */
        for (const listItem of listItems) {
            
            for (const resultado of listItem.resultados) {
                await CreateProspecto({
                    nombre: resultado['Nombre'],
                    email: resultado['Correo electrónico'],
                    telefono: resultado['Teléfono'],
                    fuente: 2,
                    
                    estatus_id: listItem.estatus_id,
                    proyecto_id: listItem.proyecto_id,

                    fecha: moment(listItem.fecha, 'D/M/YY, hh:mm A'),
                })
            }
        }
        // console.log(resultadosEtoile.length)
        // console.log(resultadosSauvage.length)
        // console.log(resultadosISY.length)

    }
}