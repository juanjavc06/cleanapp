# Módulo de Campos Personalizados

Permite gestionar los valores de cada campo asignado para un prospecto concreto.

## Estructura general

```
src/modules/custom-fields
├── application
│   ├── dto
│   │   ├── create-custom-field.dto.ts
│   │   └── update-custom-field.dto.ts
│   └── services
│       └── custom-field.service.ts
├── domain
│   ├── entities
│   │   └── custom-field.entity.ts
│   ├── interfaces
│   │   └── custom-field-props.interface.ts
│   └── repositories
│       └── custom-field.repository.ts
├── infrastructure
│   └── database
│       ├── repositories
│       │   └── custom-field.repository.ts
│       └── schemas
│           └── custom-field.schema.ts
├── presentation
│   └── controllers
│       └── custom-field.controller.ts
└── custom-field.module.ts
```
