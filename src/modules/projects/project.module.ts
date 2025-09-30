import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProjectController } from './presentation/controllers/project.controller';
import { ProjectService } from './application/services/project.service';
import { ProjectExportService } from "./application/services/project-export.service";
import { ProjectRepository } from './domain/repositories/project.repository';
import { MongoProjectRepository } from './infrastructure/database/repositories/project.repository';
import { ProjectSchema } from './infrastructure/database/schemas/project.schema';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: 'Project', schema: ProjectSchema },
        ]),
    ],
    controllers: [ProjectController],
    providers: [
        ProjectService,
        ProjectExportService,
        {
            provide: ProjectRepository,
            useClass: MongoProjectRepository,
        },
    ],
    exports: [ProjectService, ProjectRepository, ProjectExportService],
})
export class ProjectsModule {}