# Frontend (Next.js)

## Resumen
Aplicación Next.js 15 (React 19) con App Router. UI con Tailwind CSS v4 y shadcn/ui. Formularios con React Hook Form + Zod.

## Requisitos
- Node.js LTS

## Variables de entorno
- `NEXT_PUBLIC_API_URL` (URL del backend NestJS)

## Scripts
- Dev: `npm run dev`
- Build: `npm run build`
- Start: `npm start`

## Estructura
```
frontend/
  src/
    app/
      layout.tsx
      page.tsx
      admin/
        layout.tsx
        roles/page.tsx
        usuarios/page.tsx
      auth/
        login/page.tsx
        register/page.tsx
        recovery/page.tsx
        reset/page.tsx
      connect/
        dashboard/page.tsx
    components/
      admin/
      ui/
    features/
      auth/
        components/
        dtos/
        models/
        providers/
        schemas/
        services/
      users/
        models/
        services/
    hooks/
      use-mobile.ts
    lib/
      fetcher.ts
      utils.ts
    models/
      role.model.ts
```

## Conexión con la API
- El cliente HTTP vive en `src/lib/fetcher.ts`.
- Servicios por feature en `src/features/*/services`.
- Usar `NEXT_PUBLIC_API_URL` para apuntar al backend.

## UI y componentes
- Tailwind v4 y shadcn/ui para componentes base.
- Radix y Lucide en utilitarios de UI.

## Step 2 – Creación de proyecto (plantillas)
- Consumir endpoint(s) que devuelvan campos sugeridos y vista por defecto a partir de `categoryId`.
- Prefill del formulario con esos campos.
- Mostrar vista inicial (columnas) acorde a la plantilla.
