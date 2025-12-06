import { Order } from '../entities/order.entity'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'

export abstract class OrderRepository {
  abstract create(doc: Order): Promise<Order>
  abstract findAll(): Promise<Order[]>
  abstract findPaginated(query: PaginationQueryDto<any>): Promise<PaginatedResult<Order>>
  abstract findById(id: string): Promise<Order | null>
  abstract update(id: string, data: Partial<Order>): Promise<Order | null>
  abstract delete(id: string): Promise<Order | null>
}
