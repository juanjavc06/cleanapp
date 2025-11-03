import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FieldDefinitionSchema } from './infrastructure/database/schemas/field-definition.schema';
import { FieldDefinitionController } from './presentation/controllers/field-definition.controller';
import { FieldDefinitionService } from './application/services/field-definition.service';
import { FieldDefinitionRepository } from './domain/repositories/field-definition.repository';
import { MongoFieldDefinitionRepository } from './infrastructure/database/repositories/field-definition.repository';
import { ProjectSchema } from '../projects/infrastructure/database/schemas/project.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'FieldDefinition', schema: FieldDefinitionSchema },
      { name: 'Project', schema: ProjectSchema },
    ]),
  ],
  controllers: [FieldDefinitionController],
  providers: [
    FieldDefinitionService,
    { provide: FieldDefinitionRepository, useClass: MongoFieldDefinitionRepository },
  ],
  exports: [FieldDefinitionService, FieldDefinitionRepository],
})
export class FieldDefinitionsModule {}
