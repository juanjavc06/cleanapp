const { Types } = require("mongoose")
const Usuarios = require("../../models/usuarios")
const Roles = require("../../models/roles")
const Prospectos = require("../../models/prospectos")
const ProspectoActualizaciones = require("../../models/prospecto_actualizaciones")
const Estatus = require("../../models/estatus")
const db = require("../index")
const fs = require("fs")
const { ObjectId } = Types
const { getSchemaTreePermission } = require('../../app/Permissions')


const { StorageLocations, File } = require("../../app/File");
const ProyectosModel = require("../../models/proyectos")


async function migrateFiles(files, StorageLocation, _id, loc = "uploads") {

    let documentos = []

    for (let file of files) {
        if (typeof file == 'string') {
            try {
                let element = await File.add({
                    name: file,
                    buffer: fs.readFileSync("./storage/" + loc + "/" + file)
                }, {
                    path: StorageLocation,
                    uid: _id,
                })
                documentos.push(element)
            } catch (error) {
                console.log("e", error)
            }
        } else {
            documentos.push(file)
        }
    }
    return documentos

}




module.exports = {
    title: "Actualiza los estatus y los prospectos",
    description: "Genera Usuario Admin",
    seeder: async function () {
        // return ;

        // let roles = await Roles.find({})
        // for (const rol of roles) {
        //     rol.permisos = getSchemaTreePermission(true);
        //     await rol.save()
        // }
        // let usuarios = await Usuarios.find({})
        // for (const usuario of usuarios) {
        //     await usuario.save()
        // }


        let proyectos = await db.collection("proyectos").find({}).toArray()
        for (const proyecto of proyectos) {
            await ProyectosModel.updateMany({ _id: proyecto._id }, {
                $set: {
                    color: (!proyecto.color.includes("#")) ? ("#" + proyecto.color) : proyecto.color,
                    // logo: proyecto.logo ? await File.add({
                    //     name: proyecto.logo,
                    //     buffer: fs.readFileSync("./storage/uploads/" + proyecto.logo)
                    // }, {
                    //     path: StorageLocations.Proyectos.Logos,
                    //     uid: proyecto._id,
                    // }) : undefined
                }
            })


            // let estatus = await db.collection("estatuses").find({ proyectos_id: proyecto._id }).toArray()
            // for (let index = 0; index < estatus.length; index++) {
            //     const estatu = estatus[index];

            //     await Estatus.updateMany({ _id: estatu._id }, {
            //         $set: {
            //             color: (!estatu.color.includes("#")) ? ("#" + estatu.color) : estatu.color,
            //             proyecto_id: estatu.proyectos_id,
            //             usuario_id: estatu.usuarios_id,
            //             orden: index
            //         }
            //     })

            // }
        }

        let prospectos = await db.collection("prospectos").find({}).toArray()
        for (const prospecto of prospectos) {

            // if (prospecto.actividad) {
            //     for (const actividad of prospecto.actividad) {
            //         await ProspectoActualizaciones.create({
            //             ...actividad,
            //             _id: undefined,
            //             prospecto_id: prospecto._id,
            //             is_comment: actividad.comment,
            //             // files: migrateFiles(prospecto.adjuntos, StorageLocations.Prospectos.Chat, prospecto._id, "uploads")
            //         })
            //     }
            // }
            if (prospecto.asignado_a)
                prospecto.asignado_a = [prospecto.asignado_a]


            await Prospectos.updateMany({
                _id: prospecto._id
            }, {
                $set: {
                    // estatus_id: new ObjectId(prospecto.estatus),
                    // proyecto_id: new ObjectId(prospecto.proyectos_id),
                    // usuario_id: new ObjectId(prospecto.usuarios_id),
                    // asignado_a: new ObjectId(prospecto.asignado_por),
                    ...prospecto
                    // adjuntos: migrateFiles(prospecto.adjuntos, StorageLocations.Prospectos.Adjuntos, prospecto._id, "uploads"),
                },
                // $unset: ["actividad"]
            })
        }


    }
}