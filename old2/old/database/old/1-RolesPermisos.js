const Roles = require('../../models/roles')
const { getSchemaTreePermission } = require('../../app/Permissions');

module.exports = {
    title: "Agrega a los roles el arbol de permisos",
    description: "Agrega a los roles el arbol de permisos",
    seeder: async function () {
        let roles = await Roles.find({})
        for (const rol of roles) {
            rol.permisos = getSchemaTreePermission(true);
            await rol.save()

        }

    }
}
