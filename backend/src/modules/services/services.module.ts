import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { ServiceSchema } from './infrastructure/database/schemas/service.schema'
import { ServiceController } from './presentation/controllers/service.controller'
import { ServiceService } from './application/services/service.service'
import { ServiceRepository } from './domain/repositories/service.repository'
import { MongoServiceRepository } from './infrastructure/database/repositories/service.repository'

@Module({
  imports: [MongooseModule.forFeature([{ name: 'Service', schema: ServiceSchema }])],
  controllers: [ServiceController],
  providers: [
    ServiceService,
    { provide: ServiceRepository, useClass: MongoServiceRepository },
  ],
  exports: [ServiceService, ServiceRepository],
})
export class ServicesModule {}
