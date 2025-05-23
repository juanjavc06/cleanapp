const Usuarios = require("../../models/usuarios")
const Roles = require("../../models/roles")


const { getSchemaTreePermission } = require('../../app/Permissions');

module.exports = {
    title: "CAmbia correos y contraseñas de los usuarios",
    description: "Genera Usuario Admin",
    seeder: async function () {

        /*let usuarios = await Usuarios.find({})

        let count = 0

        for(let usuario of usuarios){
            
            usuario = await Usuarios.findOne({_id: usuario._id})

            usuario.email = "x" + usuario.email

            usuario.password = "123456"

            await usuario.save()

            count++;

            console.log(count)
        }*/

        let rol = await Roles.findOne({ nombre: "Administrador" })
        
        let usuario_admin = await Usuarios.create({
            "nombre": "Manuel Elizondo",
            "telefono": "6643055335",
            "email": "me@iseeyoutech.com",
            "password": 123456,
            "color": "#cccccc",
            rol_id: rol._id
        })


    }
}