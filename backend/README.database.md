# LeadConnect – Base de Datos (Backend)

Este documento resume los esquemas MongoDB (Mongoose) del backend y las reglas de relación entre ellos. Sirve como referencia para desarrollo, seeds y validaciones en la API (NestJS).

## Esquemas principales

### Project
Campos:
- `name: string` (requerido)
- `description?: string`
- `active?: boolean` (default: true)
- `image?: string`
- `banner?: string`
- `content?: string`
- `categoryId?: string` (relación lógica con ProjectCategory)
- `isTemplate?: boolean` (default: false) — marca proyectos plantilla (no se usan como proyectos normales)
- `initialized?: boolean` (default: false) — indica si el proyecto ya fue inicializado con campos/vistas

Notas:
- Los proyectos plantilla (`isTemplate=true`) se usan para definir campos/vistas por categoría y no deben recibir datos operativos.

### ProjectCategory
Campos:
- `name: string` (requerido)
- `slug: string` (requerido, único, indexado)
- `description?: string`
- `viewType: 'marketing' | 'ecommerce' | 'portfolio' | 'landing' | 'blog' | 'saas' | 'custom'` (default: 'marketing')
- `templateProjectId?: string` (referencia lógica al Project plantilla)
- `active: boolean` (default: true)

Notas:
- Cada categoría puede enlazar a un proyecto plantilla con `templateProjectId`.

### FieldDefinition
Campos:
- `project_id: ObjectId<Project>` (requerido)
- `key: string` (requerido)
- `name?: string`
- `type?: FieldTypeEnum` (enum: tipos de campo admitidos)
- `validator?: ValidatorSubdoc[]` (validaciones)
- `options?: OptionSubdoc[]` (opciones para selects, etc.)

Notas:
- Define el “catálogo” de campos para un proyecto (metamodelo).

### Field
Campos:
- `project_id: ObjectId<Project>` (requerido)
- `field_key: string` (requerido, debe corresponder a una FieldDefinition.key)
- `name?: string`
- `order?: string`
- `visible?: boolean` (default: true)
- `required?: boolean` (default: false)
- `readonly?: boolean` (default: false)
- `defaultValue?: any`
- `indexed?: boolean` (default: false)
- `unique_per_project?: boolean` (default: false)

Notas:
- Representa la configuración UI/UX y de captura para un campo en el proyecto.

### View
Campos:
- `project_id: ObjectId<Project>` (requerido)
- `filters?: string`
- `sorts?: any`
- `columns?: any` (lista de columnas visibles, p. ej. `{ key, label }`)
- `view_template_id?: ObjectId<ViewTemplate>`
- `is_default?: boolean` (default: false)

Índices/Reglas:
- Índice parcial que garantiza UNA sola vista por defecto por proyecto: `{ project_id: 1 }` con `unique: true` y filtro `is_default: true`.

### ViewTemplate
Campos:
- `project_id: ObjectId<Project>` (requerido)
- `view_template_id?: ObjectId<ViewTemplate>` (auto-referencia opcional)
- `columns?: any`
- `sorts?: any`
- `filters?: string`

Notas:
- Permite definir plantillas de vistas reutilizables.

### Account
Campos (resumen basado en seeds):
- `uuid: string`
- `name: string`
- `description?: string`
- `project_id: ObjectId<Project>`
- `user_id: ObjectId<User>`
- `snapshot: Array<{ field_key: string; value: any }>` — valores de campos al momento de registrar

Notas:
- Registra entidades de negocio vinculadas al proyecto (ej. cuentas/contactos).

### User y Role
Campos relevantes (resumen):
- `User.rol_id: ObjectId<Role>` — relación con el rol asignado
- `Role.name, Role.type, ...` — roles base del sistema (Admin/User creados vía seed)

## Reglas de relaciones

- Proyectos y categorías
  - `Project.categoryId` enlaza lógicamente con `ProjectCategory._id`.
  - `ProjectCategory.templateProjectId` enlaza al `Project` que actúa como plantilla.
  - Un `Project` con `isTemplate=true` no debe usarse para datos operativos (solo define FieldDefinitions, Fields y View(s) base).

- Campos y definiciones
  - `FieldDefinition.project_id` debe apuntar a un `Project` válido.
  - `Field.project_id` debe apuntar al mismo `Project` y su `field_key` debe existir en alguna `FieldDefinition.key` del proyecto.
  - No hay restricción de unicidad a nivel de esquema para `field_key`, pero la lógica de negocio debe mantener consistencia.

- Vistas
  - `View.project_id` es obligatorio.
  - Máximo una `View` con `is_default=true` por `project_id` (enforced por índice parcial).
  - `View.view_template_id` puede referenciar un `ViewTemplate`.
  - `ViewTemplate.project_id` también pertenece a un `Project` (puede ser un proyecto plantilla).

- Accounts
  - `Account.project_id` debe apuntar a un `Project` válido.
  - `Account.user_id` debe apuntar a un `User` válido.
  - `Account.snapshot[].field_key` debe corresponder a `FieldDefinition.key` del `project_id`.

- Usuarios y roles
  - `User.rol_id` debe apuntar a un `Role` existente.

## Reglas de negocio y convenciones

- Inicialización de proyectos
  - Un proyecto nuevo puede inicializarse según la categoría seleccionada.
  - La inicialización crea FieldDefinitions, Fields y al menos una View por defecto a partir del proyecto plantilla de la categoría.
  - Al completar la inicialización, el `Project.initialized` se marca en `true`.

- Categorías y plantillas
  - Las categorías predefinidas (seed) incluyen: Marketing, Ventas, Soporte, Producto, Éxito del Cliente.
  - Cada categoría crea un `Project` plantilla con `isTemplate=true` y `active=false`.
  - Los campos base y la vista por defecto se derivan del perfil de la categoría (ej. para marketing: `campaign`, `utm_*`, `budget`, etc.).

- Consistencia de datos
  - Evitar crear datos operativos en proyectos plantilla.
  - Mantener la correspondencia entre `Field.field_key` y `FieldDefinition.key` dentro del mismo `project_id`.
  - Respetar la unicidad de la vista por defecto por proyecto.

## Seeds

- `FieldTemplatesSeeder`
  - Garantiza que existan definiciones y campos base para proyectos si están vacíos.
  - Crea una vista por defecto (primeras 5 columnas) si no existe.
  - Genera algunas `Account` de ejemplo si no hay ningunas.

- `ProjectCategoryTemplatesSeeder`
  - Crea 5 categorías base.
  - Para cada categoría, crea un `Project` plantilla (`isTemplate=true`, `active=false`).
  - Inserta FieldDefinitions y Fields específicos por categoría.
  - Crea una View por defecto con las primeras 5 columnas y marca el proyecto `initialized=true`.
  - Guarda el `templateProjectId` en la categoría.

## Notas de implementación

- Todas las referencias se modelan como `string`/`ObjectId` en Mongoose según el esquema correspondiente.
- La API usa `ValidationPipe` global (`whitelist`, `forbidNonWhitelisted`, `transform`).
- Para CORS se permite `origin: true` con credenciales.

## Próximos pasos sugeridos

- Endpoint helper para Step 2 (creación de proyecto): dado `categoryId`, devolver
  - campos sugeridos (derivados del proyecto plantilla), y
  - la vista por defecto (columnas),
  evitando exponer directamente el proyecto plantilla al flujo normal.
