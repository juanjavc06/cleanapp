// CommunicationsModule
// Agrega y expone submódulos de comunicación por canal (email, sms, whatsapp, etc.).
// Mantiene la configuración y los proveedores por canal desacoplados para permitir
// cambiar de proveedor sin afectar a los consumidores de alto nivel.
import { Module } from '@nestjs/common';
import { EmailModule } from './email/email.module';
import { SmsModule } from './sms/sms.module';

@Module({
  imports: [EmailModule, SmsModule],
  exports: [EmailModule, SmsModule],
})
export class CommunicationsModule {}
