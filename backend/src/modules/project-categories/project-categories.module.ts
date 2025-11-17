import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { ProjectCategorySchema } from './infrastructure/database/schemas/project-category.schema'
import { ProjectCategoryController } from './presentation/controllers/project-category.controller'
import { ProjectCategoryService } from './application/services/project-category.service'
import { ProjectCategoryRepository } from './domain/repositories/category.repository'
import { MongoProjectCategoryRepository } from './infrastructure/database/repositories/project-category.repository'

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'ProjectCategory', schema: ProjectCategorySchema }]),
  ],
  controllers: [ProjectCategoryController],
  providers: [
    ProjectCategoryService,
    { provide: ProjectCategoryRepository, useClass: MongoProjectCategoryRepository },
  ],
  exports: [ProjectCategoryService, ProjectCategoryRepository],
})
export class ProjectCategoriesModule {}
