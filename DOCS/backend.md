# Backend (NestJS)

## Resumen
API en NestJS (Express) con MongoDB/Mongoose. Provee autenticación, usuarios, roles, proyectos, categorías de proyecto, campos/definiciones, vistas, storage de archivos y cuentas.

## Requisitos
- Node.js LTS
- MongoDB (MONGO_URI)

## Variables de entorno
- `PORT` (por defecto 4000 si no se define)
- `MONGO_URI` (ej: `mongodb://localhost/leadconnect`)
- Storage (MinIO) opcional:
  - `STORAGE_DRIVER=minio`
  - `MINIO_ENDPOINT`, `MINIO_PORT`, `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY`, `STORAGE_BUCKET`

## Scripts
- Dev: `npm run start:dev`
- Build: `npm run build`
- Prod: `npm run start`

## Estructura
```
backend/
  src/
    main.ts
    app.module.ts
    modules/
      auth/
      users/
      roles/
      projects/
      project-categories/
      field-definitions/
      fields/
      views/
      storage/
      accounts/
    seeds/
      templates/
        field-templates.seeder.ts
        category-project-templates.seeder.ts
```

## Base de datos
Consulta `../backend/README.database.md` para los esquemas y reglas de relación.

## Seeding
- `FieldTemplatesSeeder`: asegura definiciones/campos base y vista por defecto; genera cuentas demo si es necesario.
- `ProjectCategoryTemplatesSeeder`: crea 5 categorías (Marketing, Ventas, Soporte, Producto, Éxito del Cliente), y por cada una un proyecto plantilla con campos/vista default.

### Ejecutar seeds
Opción rápida (temporal) en `main.ts`:
```ts
// const seeder = app.get(FieldTemplatesSeeder);
// await seeder.run();
// const catSeeder = app.get(ProjectCategoryTemplatesSeeder);
// await catSeeder.run();
```

O bien crear un script dedicado que inicialice Nest y ejecute los seeders.

## Step 2 – Creación de proyecto con plantilla
- Seleccionar categoría -> usar `templateProjectId` para leer FieldDefinitions/Fields y View default.
- Inicializar el proyecto destino copiando definiciones y vista.
- Marcar `initialized=true`.

## CORS y Validación
- `ValidationPipe` global: `whitelist`, `forbidNonWhitelisted`, `transform`.
- CORS habilitado con `origin: true` y `credentials: true`.
