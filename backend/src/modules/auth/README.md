# Módulo de Autenticación

Este módulo maneja el inicio de sesión, recuperación de contraseña y validación de sesiones. Se ubica en `src/modules/auth` y está organizado por capas.

## Estructura general

```
src/modules/auth
├── application
│   ├── dto
│   │   ├── login.dto.ts
│   │   ├── recovery-password.dto.ts
│   │   └── update-password-token.dto.ts
│   ├── middlewares
│   │   └── validate-session.middleware.ts
│   └── services
│       ├── auth.service.ts
│       └── tests/
├── domain
│   ├── entities
│   │   ├── password-forgot.entity.ts
│   │   ├── session-attempt.entity.ts
│   │   └── session.entity.ts
│   └── repositories
│       ├── password-forgot.repository.ts
│       ├── session-attempt.repository.ts
│       └── session.repository.ts
├── infrastructure
│   └── database
│       ├── repositories
│       │   ├── password-forgot.repository.ts
│       │   ├── session-attempt.repository.ts
│       │   ├── session.repository.ts
│       │   └── tests/
│       └── schemas
│           ├── password-forgot.schema.ts
│           ├── session-attempt.schema.ts
│           └── session.schema.ts
├── presentation
│   └── controllers
│       └── auth.controller.ts
└── auth.module.ts
```

## Archivos principales

- **auth.module.ts**: registra servicios, repositorios y controladores para que Nest pueda inyectarlos.
- **application/dto/**: define los objetos de transferencia de datos utilizados en las solicitudes (`LoginDto`, `RecoveryPasswordDto`, `UpdatePasswordTokenDto`).
- **application/middlewares/validate-session.middleware.ts**: verifica tokens de sesión en peticiones protegidas.
- **application/services/auth.service.ts**: lógica central para login, logout y recuperación de contraseña.
- **domain/entities/**: representan los modelos de dominio para sesiones e intentos de acceso.
- **domain/repositories/**: contratos que describen cómo se persisten las entidades anteriores.
- **infrastructure/database/**: implementación Mongoose de los repositorios y sus esquemas.
- **presentation/controllers/auth.controller.ts**: expone los endpoints REST para login, logout, recovery y reset.

Los archivos de `tests/` demuestran el comportamiento esperado de cada repositorio y servicio.
