import { Injectable, ConflictException, NotFoundException } from '@nestjs/common'
import { ServiceCategory } from '../../domain/entities/service-category.entity'
import { ServiceCategoryRepository } from '../../domain/repositories/service-category.repository'
import { ServiceCategoryProps, ServiceCategoryUpdateProps } from '../../domain/interfaces/service-category-props.interface'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'

@Injectable()
export class ServiceCategoryService {
  constructor(private readonly repo: ServiceCategoryRepository) {}

  async create(props: ServiceCategoryProps): Promise<ServiceCategory> {
    const exists = await this.repo.findByKey(props.key)
    if (exists) throw new ConflictException('Category key already exists')
    return this.repo.create(ServiceCategory.create(props))
  }

  async list(query: PaginationQueryDto<any>): Promise<PaginatedResult<ServiceCategory>> {
    return this.repo.findPaginated(query)
  }

  async getById(id: string): Promise<ServiceCategory> {
    const found = await this.repo.findById(id)
    if (!found) throw new NotFoundException(`ServiceCategory ${id} not found`)
    return found
  }

  async update(id: string, data: ServiceCategoryUpdateProps): Promise<ServiceCategory> {
    const updated = await this.repo.update(id, data as Partial<ServiceCategory>)
    if (!updated) throw new NotFoundException(`ServiceCategory ${id} not found`)
    return updated
  }

  async remove(id: string): Promise<ServiceCategory> {
    const deleted = await this.repo.delete(id)
    if (!deleted) throw new NotFoundException(`ServiceCategory ${id} not found`)
    return deleted
  }
}
