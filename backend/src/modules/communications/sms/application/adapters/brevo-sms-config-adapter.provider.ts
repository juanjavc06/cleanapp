import { SmsConfigAdapterProvider, SendSmsParams } from './sms-config-adapter.provider';

export class BrevoSmsConfigAdapterProvider implements SmsConfigAdapterProvider {
  async sendSms(params: SendSmsParams): Promise<{ id: string; status: string }> {
    const Brevo = require('sib-api-v3-sdk');
    const api = new Brevo.TransactionalSMSApi();
    api.setApiKey(Brevo.TransactionalSMSApiApiKeys.apiKey, process.env.BREVO_API_KEY);

    const payload = {
      sender: params.sender ?? process.env.BREVO_SMS_SENDER,
      recipient: params.to,
      content: params.content,
      type: params.type ?? 'transactional',
      tag: params.tag,
    };

    const res = await api.sendTransacSms(payload);
    return { id: res?.messageId ?? 'brevo-sms', status: 'queued' };
  }
}
