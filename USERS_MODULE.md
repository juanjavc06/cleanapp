# Módulo de Usuarios

Ubicado en `src/modules/users`, gestiona el registro y mantenimiento de cuentas. Sigue la misma estructura por capas.

## Estructura general

```
src/modules/users
├── application
│   ├── dto
│   │   ├── create-user.dto.ts
│   │   ├── update-user.dto.ts
│   │   ├── user-filters.dto.ts
│   │   └── tests/
│   └── services
│       ├── user-export.service.ts
│       ├── user.service.ts
│       └── tests/
├── domain
│   ├── entities
│   │   └── user.entity.ts
│   ├── errors
│   │   ├── userAlreadyExists.error.ts
│   │   └── userNotFound.error.ts
│   ├── interfaces
│   │   └── user-props.interface.ts
│   └── repositories
│       └── user.repository.ts
├── infrastructure
│   └── database
│       ├── errors
│       │   └── mongo-duplicate-key.error.ts
│       ├── repositories
│       │   ├── user.repository.ts
│       │   └── tests/
│       └── schemas
│           └── user.schema.ts
├── presentation
│   └── controllers
│       └── user.controller.ts
└── user.module.ts
```

## Archivos principales

- **user.module.ts**: define los proveedores y controladores del módulo.
- **application/dto/**: contiene los modelos de datos usados en las peticiones (creación, actualización y filtros de usuarios). La carpeta `tests` valida estas clases.
- **application/services/**: `user.service.ts` implementa la lógica CRUD; `user-export.service.ts` genera reportes o descargas. La subcarpeta `tests` cubre el comportamiento de ambos servicios.
- **domain/entities/user.entity.ts**: define las propiedades y métodos del usuario dentro del dominio.
- **domain/errors/**: excepciones específicas cuando un usuario no existe o ya está registrado.
- **domain/interfaces/user-props.interface.ts**: describe los atributos requeridos para crear la entidad.
- **domain/repositories/user.repository.ts**: interfaz que implementarán los repositorios.
- **infrastructure/database/**: implementación concreta con Mongoose (`user.repository.ts` y `user.schema.ts`). También define un error para claves duplicadas.
- **presentation/controllers/user.controller.ts**: expone los endpoints REST para crear, listar, actualizar y eliminar usuarios, así como manejar avatares.

Los directorios de `tests` incluyen pruebas unitarias para asegurar la funcionalidad de cada capa.
