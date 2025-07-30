# Módulo de Templates de Campos

Agrupa conjuntos de campos que pueden activarse o desactivarse en masa para los prospectos.

## Estructura general

```
src/modules/field-templates
├── application
│   ├── dto
│   │   ├── create-field-template.dto.ts
│   │   └── update-field-template.dto.ts
│   └── services
│       └── field-template.service.ts
├── domain
│   ├── entities
│   │   └── field-template.entity.ts
│   ├── interfaces
│   │   └── field-template-props.interface.ts
│   └── repositories
│       └── field-template.repository.ts
├── infrastructure
│   └── database
│       ├── repositories
│       │   └── field-template.repository.ts
│       └── schemas
│           └── field-template.schema.ts
├── presentation
│   └── controllers
│       └── field-template.controller.ts
└── field-template.module.ts
```
