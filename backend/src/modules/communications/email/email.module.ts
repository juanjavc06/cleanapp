// EmailModule
// Expone bindings de envío de correos por canal:
// - EMAIL_CONFIG_ADAPTER: envío libre (html/text) mediante un adapter de proveedor.
// - EMAIL_TEMPLATE_SEND_REPOSITORY: envío por templateId en la plataforma.
// Por defecto se usa Brevo para ambos. Para cambiar de proveedor, sustituye los useClass
// de los bindings por otra implementación (Nodemailer, HTTP genérico, etc.).
import { Module, Provider } from '@nestjs/common';
import { EMAIL_CONFIG_ADAPTER, EMAIL_TEMPLATE_SEND_REPOSITORY } from './application/tokens';
import { EmailConfigAdapterProvider } from './application/adapters/email-config-adapter.provider';
import { BrevoEmailConfigProviderAdapter } from './application/adapters/brevo-email-config-adapter.provider';
import { EmailTemplateSendRepository } from './application/repositories/email-template-send.repository';
import { BrevoEmailTemplateSendRepository } from './application/repositories/brevo-email-template-send.repository';
import { WelcomeEmailTemplate } from './application/templates/welcome-email.template';
import { OrderPaymentReminderTemplate } from './application/templates/order-payment-reminder.template';

const EmailConfigAdapterBinding: Provider<EmailConfigAdapterProvider> = {
  provide: EMAIL_CONFIG_ADAPTER,
  useClass: BrevoEmailConfigProviderAdapter,
};

const EmailTemplateSendRepoBinding: Provider<EmailTemplateSendRepository> = {
  provide: EMAIL_TEMPLATE_SEND_REPOSITORY,
  useClass: BrevoEmailTemplateSendRepository,
};

@Module({
  providers: [
    EmailConfigAdapterBinding,
    EmailTemplateSendRepoBinding,
    WelcomeEmailTemplate,
    OrderPaymentReminderTemplate,
  ],
  exports: [
    EmailConfigAdapterBinding,
    EmailTemplateSendRepoBinding,
    WelcomeEmailTemplate,
    OrderPaymentReminderTemplate,
  ],
})
export class EmailModule {}
