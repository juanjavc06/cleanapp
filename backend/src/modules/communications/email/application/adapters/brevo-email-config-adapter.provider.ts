import { EmailConfigAdapterProvider, SendEmailParams } from './email-config-adapter.provider';

export class BrevoEmailConfigProviderAdapter implements EmailConfigAdapterProvider {
  async sendEmail(params: SendEmailParams): Promise<{ id: string; status: string }> {
    // Using runtime require to avoid type dependency at compile time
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
      subject: params.subject,
      sender: params.from ? { email: params.from } : undefined,
      htmlContent: params.html,
      textContent: params.text,
      headers: params.headers,
    };
    const res = await api.sendTransacEmail(payload);
    return { id: res?.messageId ?? 'brevo', status: 'queued' };
  }
}
