import { ServiceCategory } from '../entities/service-category.entity'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'

export abstract class ServiceCategoryRepository {
  abstract create(doc: ServiceCategory): Promise<ServiceCategory>
  abstract findAll(): Promise<ServiceCategory[]>
  abstract findPaginated(query: PaginationQueryDto<any>): Promise<PaginatedResult<ServiceCategory>>
  abstract findById(id: string): Promise<ServiceCategory | null>
  abstract findByKey(key: string): Promise<ServiceCategory | null>
  abstract update(id: string, data: Partial<ServiceCategory>): Promise<ServiceCategory | null>
  abstract delete(id: string): Promise<ServiceCategory | null>
}
