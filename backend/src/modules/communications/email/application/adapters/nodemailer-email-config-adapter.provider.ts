import { EmailConfigAdapterProvider, SendEmailParams } from './email-config-adapter.provider';

export class NodemailerEmailConfigAdapterProvider implements EmailConfigAdapterProvider {
  async sendEmail(params: SendEmailParams): Promise<{ id: string; status: string }> {
    const nodemailer = require('nodemailer');
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: false,
      auth: process.env.SMTP_USER && process.env.SMTP_PASS ? {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      } : undefined,
    });

    const info = await transporter.sendMail({
      from: params.from ?? process.env.EMAIL_FROM,
      to: params.to,
      cc: params.cc,
      bcc: params.bcc,
      subject: params.subject,
      html: params.html,
      text: params.text,
      headers: params.headers,
    });

    return { id: info?.messageId ?? 'smtp', status: 'queued' };
  }
}
