

//Estas son por defecto, para evitar copiar por todos lados.
let
    access = {
        name: "access",
        title: "Acceso al Módulo",
    },
    read = {
        name: "read",
        title: "Visualizar",
    },
    create = {
        name: "create",
        title: "Crear",
    },
    edit = {
        name: "edit",
        title: "Editar",
    },
    delete_ = {
        name: "delete",
        title: "Eliminar",
    }

//Modulos del sistema y sus permisos
let modulosPermisos = [
    {
        name: "dashboard",
        title: "Dashboard",
        description: "Visualiza el resumen de inicio y su acceso a el",
        required: [
            'prospectos|read',
            'proyectos|read'
        ]
    },
    //bitacora
    {
        name: "bitacora",
        title: "Bitacora",
        permissions: [
            {
                ...access,
                required: ["bitacora|read"]
            },
            {
                ...read,
            }
        ]
    },
    //prospectos
    {
        name: "prospectos",
        title: "Prospectos",
        permissions: [
            {
                name: "assign-vendedor",
                title: "Asignar Vendedor",
                description: "Permite asignar vendedores a los prospectos. ",
                required: [
                    "prospectos|access",
                    "prospectos|read"
                ]
            },
            {
                ...access,
                required: [
                    "prospectos|read",
                    "usuarios|read",
                    "proyectos|read",

                ],
            },
            {
                ...read,
                title: "Visualizar",
            },
            {
                ...create,
                required: [
                    "prospectos|access",
                    "prospectos|assign-vendedor"
                ],

            },
            {
                ...edit,
                required: [
                    "clientes|access",
                    "clientes|assign-vendedor"
                ],
            },
            {
                ...delete_,
                required: [
                    "clientes|access",
                    "clientes|assign-vendedor"
                ],
            },
        ]
    },
    //settings
    {
        name: "settings",
        title: "Settings",
        description: "Visualiza los datos de la cuenta.",
        permissions: [{
            ...access
        },{
            name: "usuarios",
            title: "Usuarios",
            description: "Visualiza el listado de usuarios",
            required: [
                'usuarios|access'
            ]
        }, {
            name: "roles",
            title: "Roles",
            description: "Visualiza el listado de roles",
            required: [
                'roles|access'
            ]
        },{
            name: "proyectos",
            title: "Proyectos",
            description: "Visualiza el listado de proyectos",
            required: [
                'proyectos|access'
            ]
        }]
    },
    //PROYECTOS
    {
        name: "proyectos",
        title: "Proyectos",
        permissions: [
            {
                ...access,
            },
            {
                ...read,
            },
            {
                ...create,
            },
            {
                ...edit,
            },
            {
                name: 'link-facebook',
                title: 'Enlazar con Facebook',
                required: [
                    'proyectos|access'
                ]
            },
            delete_
        ]
    },
    //RRSS
    {
        name: "citas",
        title: "Citas",
        permissions: [
            {
                ...access,
            },
            {
                ...read,
                required: [
                    "usuarios|read",
                    "proyectos|read",
                    "prospectos|read"
                ],
            },
            {
                ...create,
                required: [
                    "usuarios|read",
                    "proyectos|read",
                    "prospectos|read"
                ],
            },
            {
                ...edit,
            },
            delete_
        ]
    },
    //citas
    {
        name: "redes_sociales",
        title: "Redes Sociales",
        permissions: [
            {
                ...access,
                required: [
                    'redes_sociales|read',
                    'prospectos|read'
                ]
            },
            {
                ...read,
            },
            {
                ...create,
            },
            {
                ...edit,
            },
            delete_
        ]
    },
    //automatizaciones
    {
        name: "automatizaciones",
        title: "Automatizaciones",
        permissions: [
            {
                ...access,
                required: [
                    'automatizaciones|read',
                    'prospectos|read'
                ]
            },
            {
                ...read,
            },
            {
                ...create,
            },
            {
                ...edit,
            },
            delete_
        ]
    },
    //Asesores
    {
        name: "asesores",
        title: "Asesores",
        permissions: [
            {
                ...access,
            },
            {
                ...read,
            },
            {
                ...create,
            },
            {
                ...edit,
            },
            delete_
        ]
    },
    //Usuarios
    {
        name: "usuarios",
        title: "Usuarios",
        permissions: [
            {
                ...access,
                required: ["usuarios|read"]
            },
            {
                ...read,
            },
            {
                ...create,
                required: [
                    "usuarios|access",
                    "roles|read",

                ]
            },
            {
                ...edit,
                required: [
                    "usuarios|access",

                    "roles|read",
                ]
            },
            {
                ...delete_,
                required: ["usuarios|access"]
            },
            {
                name: "update_password",
                title: "Cambiar Contraseña",
                required: ["usuarios|access"]
            },
            {
                name: "recovery_password",
                title: "Enviar correo electronico de Recuperación de Contraseña",
                required: ["usuarios|access"]
            }
        ]
    },
    //Roles
    {
        name: "roles",
        title: "Roles de Usuario",
        permissions: [
            {
                ...access,
                required: ["roles|read"]
            },
            {
                ...read,
            },
            {
                ...create,
                required: ["roles|access"]
            },
            {
                ...edit,
                required: ["roles|access"]
            },
            delete_
        ]
    },
]


//
/**
 * @function hasPermission
 * @descripcion Formatea el arreglo de permisos a un arbol de modo que se pueda interpretar en un Schema de Mongoose
 * */
function getSchemaTreePermission(
    base = {
        type: Boolean,
        default: false
    }
) {
    let permissionsTree = {}

    //Metodo recursivo para formatear el arreglo de permisos 
    //a algo que pueda interpretar el ANTD
    let formatPermisos = (permission, name, permissionsTree) => {
        let cPermission = { title: permission.title }
        if (Array.isArray(permission.permissions)) {

            if (!permissionsTree[permission.name])
                permissionsTree[permission.name] = {}

            permission.permissions.map(item => formatPermisos(item, cPermission['name'], permissionsTree[permission.name]))
        }
        else
            permissionsTree[permission.name] = base

        return cPermission
    }
    modulosPermisos.map(permission => formatPermisos(permission, undefined, permissionsTree))
    return permissionsTree
}




/**
* @memberof ModalRoles
* @method updateTreePermissions
* @description Actualizamos el ARBOL de permisos (permisos.js) según el arreglo de elementos selecionados en el TREE ANTD
*/
let updateTreePermissions = (item) => {
    //R es el elemento a revisar, y P es el key
    let iterateTree = (tree, key, path) => {
        if (!key)
            for (const keyChild in tree)
                iterateTree(tree, keyChild, keyChild);

        if (typeof tree[key] === "object") {
            path = (Array.isArray(path)) ? path : [key]
            for (const keyChild in tree[key]) {
                //Ocupo evaluar al padre y al hijo
                let tempPath = [...path]
                tempPath.push(keyChild)
                iterateTree(tree[key], keyChild, tempPath);
            }
        } else
            tree[key] = path;

        return tree;
    }
    return iterateTree(item);
}


/**
 * @function hasPermission
 * @descripcion verifica que el usuario tenga el o los permisos ingresados 
 * @return middleware
 * */
function hasPermission(...permissionsArray) {

    //Retornamos el middlware como función, con los permisos que require
    return async function (request, response, next) {
        //Obtenemos los permisos del usuario loggeado
        let permisosUsuario = request?.user?.rol_id?.permisos
        // console.log("")

        //Obtenemos las entornos donde puede estar la variable requerida
        let { query, params, body, originalUrl } = request
        try {
            //Iteramos los permisos
            for (const permissionArray in permissionsArray) {

                let tempPermission = permisosUsuario
                //Si el permiso es un arreglo, simplemente se buscará
                let isArray = Array.isArray(permissionsArray[permissionArray])

                //Si es un objeto un arreglo
                if (isArray || typeof permissionsArray[permissionArray] === 'object') {
                    //Arreglo donde se encuentra el permiso a buscar

                    // console.log("tempPermission")
                    let permissionPath = permissionsArray[permissionArray]

                    //Si es un objeto, require de parametros para que funcione
                    if (!isArray) permissionPath = permissionsArray[permissionArray].permission

                    // Iteramos el arreglo de permisos hasta llegar al que queremos
                    for (const iterator of permissionPath) tempPermission = tempPermission[iterator]

                    if (tempPermission == false) continue;

                    let cumpleParametros = true
                    //Buscamos los elementos que require los parametros
                    if (Array.isArray(permissionsArray[permissionArray].require))
                        for (const required of permissionsArray[permissionArray].require)
                            //Si encontramos un parametro que no cumple con los requisitos
                            //Rompemos el ciclo
                            if (!(query[required] || params[required] || body[required])) {
                                cumpleParametros = false;
                                break;
                            }

                    //Si tiene permiso y cumple con los parametros
                    tempPermission = cumpleParametros && tempPermission
                } else
                    tempPermission = Boolean(permisosUsuario[permissionsArray[permissionArray]])

                if (tempPermission) return next()
            }
            return response.status(403).json({ message: 'No cuenta con el permiso correspondiente' });
        } catch (error) {
            console.log("ERR", error)
            return response.status(403).json({ message: 'No existe el permiso, o no tiene acceso a el' });
        }
    }
}


//Actualizamos el archivo de permisos JSON para actualizar el diccionar

const fs = require('fs')

if (!fs.existsSync('./lists')) 
    fs.mkdirSync('./lists')

fs.writeFileSync("./lists/permisos.json", JSON.stringify(updateTreePermissions(getSchemaTreePermission(0)), null, 5));


module.exports = {
    modulosPermisos,
    getSchemaTreePermission,
    Permisos: require("../lists/permisos.json"),
    hasPermission,
}