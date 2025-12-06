import { AbstractEmailTemplate } from './email-template.interface';
import { EmailTemplateSendRepository } from '../repositories/email-template-send.repository';

export type WelcomeEmailParams = {
  userName: string;
  userEmail: string;
  // agrega extras si quieres { [k: string]: unknown }
};

export class WelcomeEmailTemplate extends AbstractEmailTemplate<WelcomeEmailParams> {
  readonly name = 'welcome';
  constructor(repo: EmailTemplateSendRepository) {
    super(repo);
  }
  protected getTemplateId(): string {
    return process.env.BREVO_TPL_WELCOME ?? 'TPL_WELCOME_DEFAULT';
  }
}
