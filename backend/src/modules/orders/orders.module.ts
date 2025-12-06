import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { OrderSchema } from './infrastructure/database/schemas/order.schema'
import { OrderController } from './presentation/controllers/order.controller'
import { OrderService } from './application/services/order.service'
import { OrderRepository } from './domain/repositories/order.repository'
import { MongoOrderRepository } from './infrastructure/database/repositories/order.repository'

@Module({
  imports: [MongooseModule.forFeature([{ name: 'Order', schema: OrderSchema }])],
  controllers: [OrderController],
  providers: [OrderService, { provide: OrderRepository, useClass: MongoOrderRepository }],
  exports: [OrderService, OrderRepository],
})
export class OrdersModule {}
