import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FieldSchema } from './infrastructure/database/schemas/field.schema';
import { FieldController } from './presentation/controllers/field.controller';
import { FieldService } from './application/services/field.service';
import { FieldRepository } from './domain/repositories/field.repository';
import { MongoFieldRepository } from './infrastructure/database/repositories/field.repository';
import { ProjectSchema } from '../projects/infrastructure/database/schemas/project.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Field', schema: FieldSchema },
      { name: 'Project', schema: ProjectSchema },
    ]),
  ],
  controllers: [FieldController],
  providers: [
    FieldService,
    { provide: FieldRepository, useClass: MongoFieldRepository },
  ],
  exports: [FieldService, FieldRepository],
})
export class FieldsModule {}
