# Módulo de Prospectos

Gestiona las personas potencialmente interesadas en el producto. Cada prospecto puede almacenar valores de campos personalizados definidos por el usuario.

## Estructura general

```
src/modules/prospects
├── application
│   ├── dto
│   │   ├── create-prospect.dto.ts
│   │   └── update-prospect.dto.ts
│   └── services
│       └── prospect.service.ts
├── domain
│   ├── entities
│   │   └── prospect.entity.ts
│   ├── interfaces
│   │   └── prospect-props.interface.ts
│   └── repositories
│       └── prospect.repository.ts
├── infrastructure
│   └── database
│       ├── repositories
│       │   └── prospect.repository.ts
│       └── schemas
│           └── prospect.schema.ts
├── presentation
│   └── controllers
│       └── prospect.controller.ts
└── prospect.module.ts
```
