// const Acreedores = require("../../models/acreedores")
// const Inversiones = require("../../models/inversiones")
// const Propiedades = require("../../models/propiedades")
const UsuariosModel = require("../models/users.model")
const RolesModel = require("../models/roles.model")

const { getSchemaTreePermission } = require('../config/permissions');

async function seeder() {
    console.log(` ************************  EJECUTANDO SEEDERS ************************ `);
    //********************SEEDERS DE USUARIOS***************************
    let rolAdmin = await RolesModel.create({
        nombre: "Dueño",
        descripcion: "Gestiona todas las acciones dentro del sistema",
        editable: false,
        permisos: getSchemaTreePermission(true)
    })


    await UsuariosModel.create({
        nombre: "Alberto",
        apellidos: "Virrey",
        posicion: "1",
        email: "yo@albertovirrey.dev",
        password: "123456",
        tipo: 1,
        imagen: "",
        rol_id: rolAdmin._id
    })

    await UsuariosModel.create({
        nombre: "Adán",
        apellidos: "Ramirez",
        posicion: "1",
        email: "radan.code@gmail.com",
        password: "123456",
        tipo: 1,
        imagen: "",
        rol_id: rolAdmin._id
    });
}


module.exports = {
    title: "Generar Referencias",
    description: "Genera las referencias de acreedores, proveedores, propiedades e inversiones",
    seeder
}