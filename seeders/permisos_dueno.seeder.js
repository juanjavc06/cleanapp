// const Acreedores = require("../../models/acreedores")
// const Inversiones = require("../../models/inversiones")
// const Propiedades = require("../../models/propiedades")
const UsuariosModel = require("../models/users.model")
const RolesModel = require("../models/roles.model")

const { getSchemaTreePermission } = require('../config/permissions');

async function seeder() {
    console.log(` ************************  EJECUTANDO SEEDERS ************************ `);
    //********************SEEDERS DE USUARIOS***************************
    let rolAdmin = await RolesModel.updateOne(
        {
            nombre: "Dueño|Admin",
        },
        {
            $set: {
                permisos: getSchemaTreePermission(true)
            }
        }
    )
}


module.exports = {
    title: "Generar Referencias",
    description: "Genera las referencias de acreedores, proveedores, propiedades e inversiones",
    seeder
}