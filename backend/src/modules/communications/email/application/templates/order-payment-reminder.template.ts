import { AbstractEmailTemplate } from './email-template.interface';
import { EmailTemplateSendRepository } from '../repositories/email-template-send.repository';

export type OrderPaymentReminderParams = {
  customerName: string;
  customerEmail: string;
  orderId: string;
  amountDue: number;
  currency: string; // e.g., USD
  dueDate?: string; // ISO string optional
  paymentLink?: string;
  // extras
  [k: string]: unknown;
};

export class OrderPaymentReminderTemplate extends AbstractEmailTemplate<OrderPaymentReminderParams> {
  readonly name = 'orderPaymentReminder';
  constructor(repo: EmailTemplateSendRepository) {
    super(repo);
  }
  protected getTemplateId(): string {
    return process.env.BREVO_TPL_ORDER_PAYMENT_REMINDER ?? 'TPL_ORDER_PAYMENT_REMINDER_DEFAULT';
  }
}
