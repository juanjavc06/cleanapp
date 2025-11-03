import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LeadSchema } from './infrastructure/database/schemas/lead.schema';
import { LeadController } from './presentation/controllers/lead.controller';
import { LeadService } from './application/services/lead.service';
import { LeadRepository } from './domain/repositories/lead.repository';
import { MongoLeadRepository } from './infrastructure/database/repositories/lead.repository';
import { ProjectSchema } from '../projects/infrastructure/database/schemas/project.schema';
import { UserSchema } from '../users/infrastructure/database/schemas/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Lead', schema: LeadSchema },
      { name: 'Project', schema: ProjectSchema },
      { name: 'User', schema: UserSchema },
    ]),
  ],
  controllers: [LeadController],
  providers: [
    LeadService,
    { provide: LeadRepository, useClass: MongoLeadRepository },
  ],
  exports: [LeadService, LeadRepository],
})
export class LeadsModule {}
