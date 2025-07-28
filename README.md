This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Guía del proyecto

Esta sección resume el uso de React, shadcn/ui y Next.js en la base de código, junto con una descripción de las principales funcionalidades disponibles.

### 1. Tutorial básico de React

El proyecto está construido sobre componentes de React. Los hooks como `useState`, `useEffect` y `useContext` se utilizan con frecuencia para manejar estado y efectos secundarios, tal como se puede observar en la página de usuarios del área de administración【F:src/app/admin/usuarios/page.tsx†L1-L33】 y en el proveedor de autenticación【F:src/features/auth/providers/auth.provider.tsx†L1-L38】. Los formularios usan `react-hook-form` y `zod` para la validación, como se ve en el formulario de inicio de sesión【F:src/features/auth/components/login-form.tsx†L1-L38】. Estos métodos permiten mantener la interfaz sincronizada con el estado de la aplicación.

```tsx
import { useState, useEffect } from "react"

export default function Contador() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    console.log("Nuevo valor", count)
  }, [count])

  return (
    <button onClick={() => setCount((c) => c + 1)}>
      {count}
    </button>
  )
}
```

Como ejemplo de componente con subcomponentes, `AdminSidebar` define un subcomponente `NavItem` que combina `Tooltip`, `TooltipTrigger` y `TooltipContent` para los enlaces de navegación【F:src/components/admin/AdminSidebar.tsx†L14-L61】.

```tsx
function NavItem({
  href,
  label,
  Icon,
}: {
  href: string
  label: string
  Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          href={href}
          className="flex items-center gap-2 p-2 rounded hover:bg-muted"
        >
          <Icon className="size-4" />
          {!collapsed && <span>{label}</span>}
        </Link>
      </TooltipTrigger>
      {collapsed && <TooltipContent side="right">{label}</TooltipContent>}
    </Tooltip>
  )
}
```

### 2. ¿Cómo funciona shadcn/ui?

La carpeta `src/components` contiene los elementos de interfaz basados en [shadcn/ui](https://ui.shadcn.com). Estos componentes son personalizables mediante clases utilitarias de Tailwind y variantes. Un ejemplo es el componente `Button`【F:src/components/ui/button.tsx†L1-L59】, donde se definen variantes con `class-variance-authority` para crear diferentes estilos reutilizables.

Los componentes se importan desde `@/components/ui` y se utilizan directamente en las páginas. Por ejemplo, el botón que colapsa el menú lateral se declara como `<Button variant="ghost" size="icon">` y hereda los estilos definidos en `Button`.

```tsx
import { Button } from "@/components/ui/button"
import { ChevronRight } from "lucide-react"

export default function EjemploBoton() {
  return (
    <Button variant="ghost" size="icon">
      <ChevronRight className="size-4" />
    </Button>
  )
}
```

### 3. Funcionamiento de Next.js

El proyecto utiliza la estructura de rutas de la carpeta `app` de Next.js. El archivo `layout.tsx` define el diseño global y envuelve a los componentes con proveedores, como el de autenticación【F:src/app/layout.tsx†L1-L36】. Las rutas están organizadas dentro de subcarpetas (`admin`, `auth`, `connect`), y cada una contiene su propio `page.tsx`. Next.js gestiona la renderización y navegación entre estas páginas.

```tsx
// src/app/layout.tsx
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
```

Dentro de `src` se encuentran también los módulos de negocio bajo la carpeta `features`. Cada módulo (por ejemplo `auth` o `users`) agrupa sus `components`, `services`, `dtos` y `models`, siguiendo la estructura mostrada en el resumen de carpetas【F:AGENTS.md†L8-L84】.

```text
src/
  app/
    layout.tsx
    admin/
      page.tsx
    auth/
      login/page.tsx
  components/
    admin/
      AdminSidebar.tsx
    ui/
      button.tsx
  features/
    auth/
      services/
        auth.service.ts
    users/
      models/
        user.model.ts
```

### 4. Explicación profunda del proyecto

La aplicación ofrece un panel administrativo con manejo de autenticación, usuarios y roles. El contexto de autenticación `AuthProvider` mantiene la sesión del usuario【F:src/features/auth/providers/auth.provider.tsx†L25-L79】. Para la administración de usuarios, la página `admin/usuarios` implementa filtrado, paginación y exportación de datos【F:src/app/admin/usuarios/page.tsx†L27-L143】. Los servicios de `src/features` se comunican con la API mediante la utilidad `fetcher`【F:src/lib/fetcher.ts†L1-L48】 para gestionar peticiones autenticadas. La interfaz se construye con los componentes de shadcn/ui y Tailwind CSS, permitiendo un estilo coherente en toda la aplicación.

```ts
// src/lib/fetcher.ts
export async function fetcher<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(url, { ...options, credentials: "include" })
  if (!res.ok) throw new Error(res.statusText)
  return (await res.json()) as T
}
```
