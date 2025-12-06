import { Module, Provider } from '@nestjs/common';
import { SMS_CONFIG_ADAPTER } from './application/tokens';
import { SmsConfigAdapterProvider } from './application/adapters/sms-config-adapter.provider';
import { BrevoSmsConfigAdapterProvider } from './application/adapters/brevo-sms-config-adapter.provider';

const SmsConfigAdapterBinding: Provider<SmsConfigAdapterProvider> = {
  provide: SMS_CONFIG_ADAPTER,
  useClass: BrevoSmsConfigAdapterProvider,
};

@Module({
  providers: [SmsConfigAdapterBinding],
  exports: [SmsConfigAdapterBinding],
})
export class SmsModule {}
