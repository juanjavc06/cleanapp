let tipos = [
    {
        name: "asesor",
        title: "al asesor del prospecto",
        description: "La acción se ejecuta para los asesores relacionados a los prospectos",
    },
    {
        name: "prospectos-involucrados",
        title: "a los Prospectos Involucrados",
        description: "",
    },
    {
        name: "todos-prospectos",
        title: "a todos los prospectos",
        description: "La acción se ejecuta para todos los prospectos",
    },
    {
        name: "todos",
        title: "a todos los prospectos y asesores",
        description: "El correo se enviará a todos tanto asesores como prospectos",
    },
]


let acciones = [
    {
        name: "correo-electronico",
        title: "Enviar correo electronico",
        types: tipos
    },
    {
        name: "whatsapp",
        title: "Enviar mensaje de whatsapp",
        // alt: "WhatsApp",
        types: tipos
    },
    {
        name: "facebook-messenger",
        title: "Enviar mensaje de Facebook Messenger",
        // alt: "FB Messenger",
        types: tipos
    },
    {
        name: "asignar-vendedor",
        title: "Asignar al vendedor",
        // alt: "Vendedor",
        types: [
            {
                name: "menos-prospectos",
                title: "con menos prospectos",
                description: "Asigna un vendedor con menos prospectos",

            },
            {
                name: "aleatorio",
                title: "de forma aleatoria",
                description: "Asigna un vendedor aleatorio",

            }
        ]
    }

]

module.exports = {
    acciones
}