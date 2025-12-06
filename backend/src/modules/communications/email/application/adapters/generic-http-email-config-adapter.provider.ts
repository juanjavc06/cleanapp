import { EmailConfigAdapterProvider, SendEmailParams } from './email-config-adapter.provider';

// Ejemplo de proveedor genérico por HTTP (skeleton). Cambia la URL y auth según tu servicio.
export class GenericHttpEmailConfigAdapterProvider implements EmailConfigAdapterProvider {
  async sendEmail(params: SendEmailParams): Promise<{ id: string; status: string }> {
    const fetch = require('node-fetch');
    const res = await fetch(process.env.GENERIC_EMAIL_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GENERIC_EMAIL_API_TOKEN}`,
      },
      body: JSON.stringify({
        to: params.to,
        subject: params.subject,
        html: params.html,
        text: params.text,
        from: params.from,
        cc: params.cc,
        bcc: params.bcc,
        headers: params.headers,
      }),
    });
    const data = await res.json().catch(() => ({}));
    return { id: data.id ?? 'generic', status: res.ok ? 'queued' : 'failed' };
  }
}
