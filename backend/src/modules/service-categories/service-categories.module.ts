import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { ServiceCategorySchema } from './infrastructure/database/schemas/service-category.schema'
import { ServiceCategoryController } from './presentation/controllers/service-category.controller'
import { ServiceCategoryService } from './application/services/service-category.service'
import { ServiceCategoryRepository } from './domain/repositories/service-category.repository'
import { MongoServiceCategoryRepository } from './infrastructure/database/repositories/service-category.repository'

@Module({
  imports: [MongooseModule.forFeature([{ name: 'ServiceCategory', schema: ServiceCategorySchema }])],
  controllers: [ServiceCategoryController],
  providers: [
    ServiceCategoryService,
    { provide: ServiceCategoryRepository, useClass: MongoServiceCategoryRepository },
  ],
  exports: [ServiceCategoryService, ServiceCategoryRepository],
})
export class ServiceCategoriesModule {}
