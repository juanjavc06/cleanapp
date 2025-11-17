# Documentation moved

This file is kept for backwards compatibility. Please refer to the centralized docs:

- DOCS index: ../DOCS/README.md
- Backend docs: ../DOCS/backend.md
- Frontend docs: ../DOCS/frontend.md
- Database schemas and relations: ../backend/README.database.md

# Guidelines

- Run `npm run lint` before committing code. If it fails because dependencies are missing, mention this in the PR.
- UI components live in `src/components`. Most of these are [shadcn/ui](https://ui.shadcn.com) elements.

## Folder Structure (`src`)

```text
src/
  app/
    layout.tsx
    page.tsx
    globals.css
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
      AdminNavbar.tsx
      AdminSidebar.tsx
    ui/
      avatar.tsx
      badge.tsx
      button.tsx
      card.tsx
      checkbox.tsx
      command.tsx
      dialog.tsx
      form.tsx
      input.tsx
      label.tsx
      menubar.tsx
      popover.tsx
      select.tsx
      separator.tsx
      sheet.tsx
      sidebar.tsx
      skeleton.tsx
      sonner.tsx
      table.tsx
      tooltip.tsx
  features/
    auth/
      components/
        index.ts
        login-form.tsx
        recovery-form.tsx
        register-form.tsx
        reset-form.tsx
      dtos/
        index.ts
        login.dto.ts
        recovery-password.dto.ts
        register.dto.ts
        update-password-token.dto.ts
      models/
        auth-response.model.ts
      providers/
        auth.provider.tsx
      schemas/
        login.schema.ts
      services/
        auth.service.ts
    users/
      models/
        user.model.ts
      services/
        user.service.ts
  hooks/
    use-mobile.ts
  lib/
    fetcher.ts
    utils.ts
  models/
    role.model.ts
```
