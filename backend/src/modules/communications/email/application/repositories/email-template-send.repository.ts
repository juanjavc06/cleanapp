export type SendTemplateParams = {
  to: string;
  templateId: string; // ID/Alias en la plataforma (Brevo/SendGrid/etc.)
  params: Record<string, any>;
  from?: string;
  cc?: string[];
  bcc?: string[];
  subject?: string;
};

export interface EmailTemplateSendRepository {
  sendTemplate(params: SendTemplateParams): Promise<{ id: string; status: string }>;
}
