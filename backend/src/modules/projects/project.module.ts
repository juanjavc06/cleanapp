import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProjectController } from './presentation/controllers/project.controller';
import { ProjectService } from './application/services/project.service';
import { ProjectExportService } from "./application/services/project-export.service";
import { ProjectRepository } from './domain/repositories/project.repository';
import { MongoProjectRepository } from './infrastructure/database/repositories/project.repository';
import { ProjectSchema } from './infrastructure/database/schemas/project.schema';
import { StorageModule } from '../storage/storage.module';
import { ProjectCategoriesModule } from '../project-categories/project-categories.module';
import { TasksModule } from '../tasks/task.module';
import { ScaffoldingService } from './application/services/scaffolding.service';
import { StorageLocations } from '../storage/storage-locations';
import { FieldDefinitionSchema } from '../field-definitions/infrastructure/database/schemas/field-definition.schema';
import { FieldSchema } from '../fields/infrastructure/database/schemas/field.schema';
import { ViewSchema } from '../views/infrastructure/database/schemas/view.schema';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: 'Project', schema: ProjectSchema },
            { name: 'FieldDefinition', schema: FieldDefinitionSchema },
            { name: 'Field', schema: FieldSchema },
            { name: 'View', schema: ViewSchema },
        ]),
        StorageModule,
        ProjectCategoriesModule,
        TasksModule,
    ],
    controllers: [ProjectController],
    providers: [
        ProjectService,
        ProjectExportService,
        ScaffoldingService,
        {
            provide: 'PROJECT_IMAGE_LOCATION',
            useValue: StorageLocations.Project.Image,
        },
        {
            provide: 'PROJECT_BANNER_LOCATION',
            useValue: StorageLocations.Project.Banner,
        },
        {
            provide: ProjectRepository,
            useClass: MongoProjectRepository,
        },
    ],
    exports: [ProjectService, ProjectRepository, ProjectExportService],
})
export class ProjectsModule {}