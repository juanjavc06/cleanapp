import { Controller, Post, Get, Patch, Delete, Param, Body, Query } from '@nestjs/common'
import { OrderService } from '../../application/services/order.service'
import { Order } from '../../domain/entities/order.entity'
import { OrderProps, OrderUpdateProps } from '../../domain/interfaces/order-props.interface'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'

@Controller('orders')
export class OrderController {
  constructor(private readonly service: OrderService) {}

  @Post()
  async create(@Body() dto: OrderProps): Promise<Order> { return this.service.create(dto) }
  @Get()
  async list(@Query() q: PaginationQueryDto<any>): Promise<PaginatedResult<Order>> { return this.service.list(q) }
  @Get(':id')
  async get(@Param('id') id: string): Promise<Order> { return this.service.getById(id) }
  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: OrderUpdateProps): Promise<Order> { return this.service.update(id, dto) }
  @Delete(':id')
  async remove(@Param('id') id: string): Promise<Order> { return this.service.remove(id) }
}
