import { Injectable, NotFoundException } from '@nestjs/common'
import { Order } from '../../domain/entities/order.entity'
import { OrderRepository } from '../../domain/repositories/order.repository'
import { OrderProps, OrderUpdateProps } from '../../domain/interfaces/order-props.interface'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'

@Injectable()
export class OrderService {
  constructor(private readonly repo: OrderRepository) {}

  async create(props: OrderProps): Promise<Order> { return this.repo.create(Order.create(props)) }
  async list(q: PaginationQueryDto<any>): Promise<PaginatedResult<Order>> { return this.repo.findPaginated(q) }
  async getById(id: string): Promise<Order> {
    const found = await this.repo.findById(id)
    if (!found) throw new NotFoundException(`Order ${id} not found`)
    return found
  }
  async update(id: string, dto: OrderUpdateProps): Promise<Order> {
    const updated = await this.repo.update(id, dto as Partial<Order>)
    if (!updated) throw new NotFoundException(`Order ${id} not found`)
    return updated
  }
  async remove(id: string): Promise<Order> {
    const deleted = await this.repo.delete(id)
    if (!deleted) throw new NotFoundException(`Order ${id} not found`)
    return deleted
  }
}
