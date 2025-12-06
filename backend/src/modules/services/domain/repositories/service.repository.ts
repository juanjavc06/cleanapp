import { Service } from '../entities/service.entity'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'

export abstract class ServiceRepository {
  abstract create(doc: Service): Promise<Service>
  abstract findAll(): Promise<Service[]>
  abstract findPaginated(query: PaginationQueryDto<any>): Promise<PaginatedResult<Service>>
  abstract findById(id: string): Promise<Service | null>
  abstract findByKey(key: string): Promise<Service | null>
  abstract update(id: string, data: Partial<Service>): Promise<Service | null>
  abstract delete(id: string): Promise<Service | null>
}
