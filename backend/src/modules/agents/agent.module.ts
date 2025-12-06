import { Module, forwardRef } from '@nestjs/common'
import { AgentService } from './application/services/agent.service'
import { AgentController } from './presentation/controllers/agent.controller'
import { UserModule } from '../users/user.module'
import { MongooseModule } from '@nestjs/mongoose'
import { AgentSchema } from './infrastructure/database/schemas/agent.schema'
import { AgentRepository } from './domain/repositories/agent.repository'
import { MongoAgentRepository } from './infrastructure/database/repositories/agent.repository'

@Module({
  imports: [
    forwardRef(() => UserModule),
    MongooseModule.forFeature([{ name: 'Agent', schema: AgentSchema }]),
  ],
  controllers: [AgentController],
  providers: [
    AgentService,
    { provide: AgentRepository, useClass: MongoAgentRepository },
  ],
  exports: [AgentService, AgentRepository],
})
export class AgentsModule {}
