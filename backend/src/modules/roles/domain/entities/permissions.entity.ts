import { Permission } from "./permission.entity"

const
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
export const modulosPermisos = <Permission[]>[
    Permission.create({
        name: "roles",
        title: "Roles de Usuario",
        description: "Permisos de Roles",
        required: ["roles", "access"],
        permissions: [
            Permission.create({
                ...access,
                description: "Permite acceder al módulo de roles",
                required: ["roles", "read"],
            }),
            Permission.create({
                ...read,
                description: "Permite visualizar los roles de usuario",
            }),
            Permission.create({
                ...create,
                description: "Permite crear roles de usuario",
                required: ["roles", "access"],//Requiere acceso al módulo para crear
            }),
            Permission.create({
                ...edit,
                description: "Permite editar roles de usuario",
                required: ["roles", "access"],//Requiere acceso al módulo para editar
            }),
            Permission.create({
                ...delete_,
                description: "Permite eliminar roles de usuario",
                required: ["roles", "access"], //Requiere acceso al módulo para eliminar
            }),
        ]
    }),

    Permission.create({
        name: "users",
        title: "Usuarios",
        description: "Permisos de Usuarios",
        required: ["users", "access"],
        permissions: [
            Permission.create({
                ...access,
                description: "Permite acceder al módulo de usuarios",
                required: ["users", "read"],
            }),
            Permission.create({
                ...read,
                description: "Permite visualizar los usuarios",
            }),
            Permission.create({
                ...create,
                description: "Permite crear usuarios",
                required: ["users", "access"],//Requiere acceso al módulo para crear
            }),
            Permission.create({
                ...edit,
                description: "Permite editar usuarios",
                required: ["users", "access"],//Requiere acceso al módulo para editar
            }),
            Permission.create({
                name: "TITLE",
                title: "Title",
                description: "Permite eliminar usuarios",
                permissions: [
                    Permission.create({
                        ...access,
                        description: "Permite acceder al módulo de roles",
                        // required: ["roles", "read"],
                    }),
                    Permission.create({
                        ...read,
                        description: "Permite visualizar los roles de usuario",
                    }),
                    Permission.create({
                        ...create,
                        description: "Permite crear roles de usuario",
                        // required: ["roles", "access"],//Requiere acceso al módulo para crear
                    }),
                    Permission.create({
                        ...edit,
                        description: "Permite editar roles de usuario",
                        // required: ["roles", "access"],//Requiere acceso al módulo para editar
                    }),
                    Permission.create({
                        ...delete_,
                        description: "Permite eliminar roles de usuario",
                        // required: ["roles", "access"], //Requiere acceso al módulo para eliminar
                    }),
                    Permission.create({
                        ...delete_,
                        description: "Solcitude",
                        // required: ["roles", "access"], //Requiere acceso al módulo para eliminar
                    }),
                ]
                // required: ["users", "access"], //Requiere acceso al módulo para eliminar
            }),
        ]
    }),
]

