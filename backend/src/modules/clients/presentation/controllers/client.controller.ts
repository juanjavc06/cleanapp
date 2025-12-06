import { Controller, Get, Param } from '@nestjs/common'
import { ClientService, PublicUser } from '../../application/services/client.service'

@Controller('clients')
export class ClientController {
  constructor(private readonly clients: ClientService) {}

  @Get(':id')
  async getPublic(@Param('id') id: string): Promise<PublicUser> {
    return this.clients.getClientUserCopy(id)
  }
}
