const Estatus = require("../../models/estatus")
const Usuarios = require("../../models/usuarios")
const Proyectos = require("../../models/proyectos")

const list = [{
    nombre: "Perdido/Cancelado",
    descripcion: "Estatus de prueba",
    color: '#ff4d4d',
    tipo: 0,
},{
    nombre: "Inicial",
    descripcion: "Estatus de prueba",
    color: '#3366E6',
    tipo: 1,
},{
    nombre: "En proceso",
    descripcion: "Estatus de prueba",
    color: '#CCCC00',
    tipo: 2,
},{
    nombre: "Completado",
    descripcion: "Estatus de prueba",
    color: '#33991A',
    tipo: 3,
}]

module.exports = {
    title: "Genera Estatus",
    description: "Genera Estatus de prueba pero require proyectos existentes",
    seeder: async function () {

        
        let proyectos = await Proyectos.find({})
        let admin = await Usuarios.findOne({nombre: 'Humanistics'})

        if(!admin || proyectos.lenght < 1) {
            console.log("No hay un usuario de humanistics o proyectos")
            return
        }

        for(let proyecto of proyectos){
            for(let item of list){
                await Estatus.create({
                    ...item,
                    orden: 0,
                    proyecto_id: proyecto._id,
                    usuario_id: admin._id,
                })
            }
        }

        console.log('Estatus creado')
    }
}