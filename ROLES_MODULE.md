# Módulo de Roles

Ubicado en `src/modules/roles`, administra los permisos y grupos de usuarios. La estructura sigue el mismo patrón de capas.

## Estructura general

```
src/modules/roles
├── application
│   ├── dto
│   │   ├── createRole.dto.ts
│   │   ├── role-filters.dto.ts
│   │   └── updateRole.dto.ts
│   ├── mappers
│   │   └── role.mapper.ts
│   └── services
│       ├── role.service.ts
│       └── tests/
├── domain
│   ├── entities
│   │   ├── permission.entity.ts
│   │   ├── permissions.entity.ts
│   │   └── role.entity.ts
│   ├── errors
│   │   └── roleAlreadyExists.error.ts
│   ├── interfaces
│   │   ├── permission-props.interface.ts
│   │   ├── role-props.interface.ts
│   │   └── role-repository.interface.ts
│   └── repositories
│       └── role.repository.ts
├── infrastructure
│   └── database
│       ├── repositories
│       │   ├── role.repository.ts
│       │   └── tests/
│       └── schemas
│           ├── permission.schema.ts
│           └── role.schema.ts
├── presentation
│   └── controllers
│       └── role.controller.ts
└── role.module.ts
```

## Archivos principales

- **role.module.ts**: declara los controladores y proveedores necesarios para Nest.
- **application/dto/**: define los DTO utilizados al crear, filtrar o actualizar roles.
- **application/mappers/role.mapper.ts**: transforma entidades a objetos de respuesta.
- **application/services/role.service.ts**: implementa la lógica CRUD y la paginación de roles.
- **domain/entities/**: contienen las definiciones de los roles y sus permisos.
- **domain/errors/roleAlreadyExists.error.ts**: se lanza al intentar crear un rol duplicado.
- **domain/interfaces/**: contratos que describen la estructura de un rol y de su repositorio.
- **domain/repositories/role.repository.ts**: interfaz que debe implementar la persistencia.
- **infrastructure/database/**: esquemas y repositorios basados en Mongoose para almacenar roles y permisos.
- **presentation/controllers/role.controller.ts**: expone los endpoints para crear, listar, actualizar y eliminar roles.

Las carpetas `tests` contienen las pruebas unitarias de los servicios y repositorios.
