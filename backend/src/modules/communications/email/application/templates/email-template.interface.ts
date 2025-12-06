import { EmailTemplateSendRepository } from '../repositories/email-template-send.repository';

export type BaseTemplateOptions = {
  to: string;
  from?: string;
  cc?: string[];
  bcc?: string[];
  subject?: string;
};

export interface EmailTemplate<P extends Record<string, any>> {
  readonly name: string;
  send(params: P, options: BaseTemplateOptions): Promise<{ id: string; status: string }>;
}

export abstract class AbstractEmailTemplate<P extends Record<string, any>> implements EmailTemplate<P> {
  abstract readonly name: string;
  protected abstract getTemplateId(): string;
  constructor(protected readonly repo: EmailTemplateSendRepository) {}

  async send(params: P, options: BaseTemplateOptions) {
    return this.repo.sendTemplate({
      to: options.to,
      from: options.from,
      cc: options.cc,
      bcc: options.bcc,
      subject: options.subject,
      templateId: this.getTemplateId(),
      params,
    });
  }
}
