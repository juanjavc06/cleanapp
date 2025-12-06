import { Module, forwardRef } from '@nestjs/common'
import { ClientService } from './application/services/client.service'
import { ClientController } from './presentation/controllers/client.controller'
import { UserModule } from '../users/user.module'

@Module({
  imports: [forwardRef(() => UserModule)],
  controllers: [ClientController],
  providers: [ClientService],
  exports: [ClientService],
})
export class ClientsModule {}
