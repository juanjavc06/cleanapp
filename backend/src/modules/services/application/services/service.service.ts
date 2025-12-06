import { Injectable, ConflictException, NotFoundException } from '@nestjs/common'
import { Service } from '../../domain/entities/service.entity'
import { ServiceRepository } from '../../domain/repositories/service.repository'
import { ServiceProps, ServiceUpdateProps } from '../../domain/interfaces/service-props.interface'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'

@Injectable()
export class ServiceService {
  constructor(private readonly repo: ServiceRepository) {}

  async create(props: ServiceProps): Promise<Service> {
    const exists = await this.repo.findByKey(props.key)
    if (exists) throw new ConflictException('Service key already exists')
    return this.repo.create(Service.create(props))
  }

  async list(query: PaginationQueryDto<any>): Promise<PaginatedResult<Service>> {
    return this.repo.findPaginated(query)
  }

  async getById(id: string): Promise<Service> {
    const found = await this.repo.findById(id)
    if (!found) throw new NotFoundException(`Service ${id} not found`)
    return found
  }

  async update(id: string, data: ServiceUpdateProps): Promise<Service> {
    const updated = await this.repo.update(id, data as Partial<Service>)
    if (!updated) throw new NotFoundException(`Service ${id} not found`)
    return updated
  }

  async remove(id: string): Promise<Service> {
    const deleted = await this.repo.delete(id)
    if (!deleted) throw new NotFoundException(`Service ${id} not found`)
    return deleted
  }
}
