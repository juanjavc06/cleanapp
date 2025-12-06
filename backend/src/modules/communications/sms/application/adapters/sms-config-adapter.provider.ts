export type SendSmsParams = {
  to: string;
  content: string;
  sender?: string;
  type?: 'transactional' | 'marketing';
  tag?: string;
};

export interface SmsConfigAdapterProvider {
  sendSms(params: SendSmsParams): Promise<{ id: string; status: string }>;
}
