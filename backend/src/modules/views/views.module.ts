import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ViewTemplateSchema } from './infrastructure/database/schemas/view-template.schema';
import { ViewSchema } from './infrastructure/database/schemas/view.schema';
import { MaterialViewSchema } from './infrastructure/database/schemas/material-view.schema';
import { ViewTemplateController } from './presentation/controllers/view-template.controller';
import { ViewController } from './presentation/controllers/view.controller';
import { MaterialViewController } from './presentation/controllers/material-view.controller';
import { ViewTemplateService } from './application/services/view-template.service';
import { ViewService } from './application/services/view.service';
import { MaterialViewService } from './application/services/material-view.service';
import { ViewTemplateRepository } from './domain/repositories/view-template.repository';
import { ViewRepository } from './domain/repositories/view.repository';
import { MaterialViewRepository } from './domain/repositories/material-view.repository';
import { MongoViewTemplateRepository } from './infrastructure/database/repositories/view-template.repository';
import { MongoViewRepository } from './infrastructure/database/repositories/view.repository';
import { MongoMaterialViewRepository } from './infrastructure/database/repositories/material-view.repository';
import { ProjectSchema } from '../projects/infrastructure/database/schemas/project.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'ViewTemplate', schema: ViewTemplateSchema },
      { name: 'View', schema: ViewSchema },
      { name: 'MaterialView', schema: MaterialViewSchema },
      { name: 'Project', schema: ProjectSchema },
    ]),
  ],
  controllers: [ViewTemplateController, ViewController, MaterialViewController],
  providers: [
    ViewTemplateService,
    ViewService,
    MaterialViewService,
    { provide: ViewTemplateRepository, useClass: MongoViewTemplateRepository },
    { provide: ViewRepository, useClass: MongoViewRepository },
    { provide: MaterialViewRepository, useClass: MongoMaterialViewRepository },
  ],
  exports: [ViewTemplateService, ViewService, MaterialViewService],
})
export class ViewsModule {}
