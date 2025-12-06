import { EmailTemplateSendRepository, SendTemplateParams } from './email-template-send.repository';

export class BrevoEmailTemplateSendRepository implements EmailTemplateSendRepository {
  async sendTemplate(params: SendTemplateParams): Promise<{ id: string; status: string }> {
    const Brevo = require('sib-api-v3-sdk');
    const api = new Brevo.TransactionalEmailsApi();
    api.setApiKey(Brevo.TransactionalEmailsApiApiKeys.apiKey, process.env.BREVO_API_KEY);

    const to = [{ email: params.to }];
    const cc = (params.cc ?? []).map((e: string) => ({ email: e }));
    const bcc = (params.bcc ?? []).map((e: string) => ({ email: e }));

    const payload = {
      to,
      cc: cc.length ? cc : undefined,
      bcc: bcc.length ? bcc : undefined,
      sender: params.from ? { email: params.from } : undefined,
      templateId: Number.isNaN(Number(params.templateId)) ? undefined : Number(params.templateId),
      // Brevo acepta templateId numérico; si usas alias, cambia a 'templateName' o mapea ID en DB
      params: params.params,
      subject: params.subject,
    };

    const res = await api.sendTransacEmail(payload);
    return { id: res?.messageId ?? 'brevo-template', status: 'queued' };
  }
}
