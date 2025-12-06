export type SendEmailParams = {
  to: string;
  subject: string;
  html?: string;
  text?: string;
  from?: string;
  cc?: string[];
  bcc?: string[];
  headers?: Record<string, string>;
};

export interface EmailConfigAdapterProvider {
  sendEmail(params: SendEmailParams): Promise<{ id: string; status: string }>;
}
