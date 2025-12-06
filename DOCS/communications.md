# Communications – Email Module

Este documento explica la arquitectura y el uso del módulo `communications/email` para el envío de correos, con soporte de:
- Envío libre (sin plantilla) mediante adapters de proveedor.
- Envío por plantilla alojada en la plataforma (p. ej. Brevo/Sendinblue) a través de un repositorio.
- Plantillas tipadas en el código (Welcome, OrderPaymentReminder) que sólo definen los parámetros requeridos; el contenido/HTML vive en la plataforma.

## Estructura

```
backend/src/modules/communications/
  communications.module.ts
  email/
    email.module.ts
    application/
      tokens.ts                     # tokens de DI (EMAIL_CONFIG_ADAPTER, EMAIL_TEMPLATE_SEND_REPOSITORY)
      adapters/
        email-config-adapter.provider.ts           # interfaz base (sendEmail)
        brevo-email-config-adapter.provider.ts     # implementación real para Brevo
        nodemailer-email-config-adapter.provider.ts# ejemplo SMTP (Nodemailer)
        generic-http-email-config-adapter.provider.ts # ejemplo HTTP genérico
      repositories/
        email-template-send.repository.ts          # interfaz (sendTemplate)
        brevo-email-template-send.repository.ts    # implementación Brevo (templateId)
      templates/
        email-template.interface.ts                # contrato y clase base para templates tipados
        welcome-email.template.ts                  # plantilla tipada: Welcome
        order-payment-reminder.template.ts         # plantilla tipada: OrderPaymentReminder
```

## Conceptos clave

- Adapter de Configuración (envío libre)
  - `EmailConfigAdapterProvider` con `sendEmail({ to, subject, html?, text?, ... })`.
  - Implementaciones:
    - `BrevoEmailConfigProviderAdapter` (usa `BREVO_API_KEY`).
    - `NodemailerEmailConfigAdapterProvider` (usa SMTP/envs).
    - `GenericHttpEmailConfigAdapterProvider` (esqueleto por HTTP).

- Repositorio de Plantillas (envío por templateId)
  - `EmailTemplateSendRepository.sendTemplate({ to, templateId, params, ... })`.
  - Implementación `BrevoEmailTemplateSendRepository` (acepta `templateId` numérico de Brevo y `params`).
  - El HTML/plantilla vive en la plataforma; aquí sólo pasamos variables.

- Plantillas Tipadas (contratos por caso de uso)
  - `EmailTemplate<P>` y `AbstractEmailTemplate<P>`: definen `send(params, options)` y resuelven `templateId` mediante `getTemplateId()`.
  - Incluidas:
    - `WelcomeEmailTemplate` con `WelcomeEmailParams { userName, userEmail }`.
    - `OrderPaymentReminderTemplate` con `OrderPaymentReminderParams { customerName, customerEmail, orderId, amountDue, currency, ... }`.
  - Los `templateId` se leen de variables de entorno (p. ej. `BREVO_TPL_WELCOME`).

## Variables de entorno

- Brevo (Sendinblue)
  - `BREVO_API_KEY` (requerido para enviar con Brevo)
  - `BREVO_TPL_WELCOME` (opcional; fallback `TPL_WELCOME_DEFAULT`)
  - `BREVO_TPL_ORDER_PAYMENT_REMINDER` (opcional; fallback `TPL_ORDER_PAYMENT_REMINDER_DEFAULT`)

- SMTP/Nodemailer (opcional)
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`

- Genérico HTTP (opcional)
  - `GENERIC_EMAIL_API_URL`, `GENERIC_EMAIL_API_TOKEN`

## Cómo cambiar de proveedor

Por defecto, `email.module.ts` vincula:
- `EMAIL_CONFIG_ADAPTER` -> `BrevoEmailConfigProviderAdapter`
- `EMAIL_TEMPLATE_SEND_REPOSITORY` -> `BrevoEmailTemplateSendRepository`

Para usar otro proveedor:
1) Crea una clase que implemente `EmailConfigAdapterProvider` o `EmailTemplateSendRepository` según corresponda.
2) Cambia el `useClass` del binding en `email.module.ts`.
3) Ajusta las env vars.

No necesitas tocar controllers/servicios que consuman estos tokens.

## Uso en servicios

- Enviar correo libre (sin plantilla):
```ts
import { Inject, Injectable } from '@nestjs/common';
import { EMAIL_CONFIG_ADAPTER } from '@/modules/communications/email/application/tokens';
import { EmailConfigAdapterProvider } from '@/modules/communications/email/application/adapters/email-config-adapter.provider';

@Injectable()
export class FreeEmailUseCase {
  constructor(@Inject(EMAIL_CONFIG_ADAPTER) private readonly email: EmailConfigAdapterProvider) {}

  async sendRaw() {
    await this.email.sendEmail({
      to: 'destinatario@correo.com',
      subject: 'Asunto',
      html: '<p>Hola</p>',
      from: process.env.EMAIL_FROM,
    });
  }
}
```

- Enviar plantilla Welcome:
```ts
import { Injectable } from '@nestjs/common';
import { WelcomeEmailTemplate } from '@/modules/communications/email/application/templates/welcome-email.template';

@Injectable()
export class WelcomeFlow {
  constructor(private readonly welcomeTpl: WelcomeEmailTemplate) {}

  async run(user: { name: string; email: string }) {
    await this.welcomeTpl.send(
      { userName: user.name, userEmail: user.email },
      { to: user.email, subject: '¡Bienvenido!' },
    );
  }
}
```

- Enviar plantilla Recordatorio de Pago:
```ts
import { Injectable } from '@nestjs/common';
import { OrderPaymentReminderTemplate } from '@/modules/communications/email/application/templates/order-payment-reminder.template';

@Injectable()
export class BillingFlow {
  constructor(private readonly reminderTpl: OrderPaymentReminderTemplate) {}

  async remind(input: { name: string; email: string; orderId: string; amount: number; currency: string; link?: string; }) {
    await this.reminderTpl.send(
      {
        customerName: input.name,
        customerEmail: input.email,
        orderId: input.orderId,
        amountDue: input.amount,
        currency: input.currency,
        paymentLink: input.link,
      },
      { to: input.email, subject: 'Recordatorio de pago' },
    );
  }
}
```

## Notas y buenas prácticas

- Mantén los templates (HTML) en la plataforma; aquí solo define parámetros.
- Centraliza `templateId` en env vars o en una futura tabla de mapeos si necesitas multi-idioma/versiones.
- Añade validaciones (Zod/DTOs) si quieres asegurar la forma de `params` en runtime.
- Considera logs y auditoría de envíos (id, status, to, template, proveedor) para soporte y reporting.

## Roadmap corto

- Agregar endpoints HTTP específicos para cada template si se requiere consumo externo.
- Añadir un `TemplateRegistryService` respaldado en DB para soportar locales, A/B y cambios sin despliegue.
- Integrar colas (BullMQ) para masivos y reintentos.
