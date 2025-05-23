const { Types } = require("mongoose")
const { ObjectId } = Types
const moment = require("moment")
const UsuariosModel = require("../../models/usuarios")
const Roles = require("../../models/roles")


const { getSchemaTreePermission } = require('../../app/Permissions');

module.exports = {
    title: "Genera Nuevas contraseñas a los  usuarios",
    description: "Le genera contraseñas a los usuarios",
    seeder: async function () {

        let usuarios = await UsuariosModel.find({})

        for (const usuario of usuarios) {
            
            usuario.password = '123456'
            await usuario.save()

        }

    }
}