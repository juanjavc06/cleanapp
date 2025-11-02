# Módulo de Campos Asignados

Define los campos por defecto que tendrá cada prospecto. Cada campo posee un tipo basado en HubSpot y puede activarse o desactivarse según la configuración.

## Estructura general

```
src/modules/prospect-fields
├── application
│   ├── dto
│   │   ├── create-prospect-field.dto.ts
│   │   └── update-prospect-field.dto.ts
│   ├── enums
│   │   └── field-type.enum.ts
│   └── services
│       └── prospect-field.service.ts
├── domain
│   ├── entities
│   │   └── prospect-field.entity.ts
│   ├── interfaces
│   │   └── prospect-field-props.interface.ts
│   └── repositories
│       └── prospect-field.repository.ts
├── infrastructure
│   └── database
│       ├── repositories
│       │   └── prospect-field.repository.ts
│       └── schemas
│           └── prospect-field.schema.ts
├── presentation
│   └── controllers
│       └── prospect-field.controller.ts
└── prospect-field.module.ts
```
