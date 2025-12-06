import { Injectable, NotFoundException } from '@nestjs/common'
import { Incident } from '../../domain/entities/incident.entity'
import { IncidentRepository } from '../../domain/repositories/incident.repository'
import { IncidentProps, IncidentUpdateProps } from '../../domain/interfaces/incident-props.interface'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'

@Injectable()
export class IncidentService {
  constructor(private readonly repo: IncidentRepository) {}

  async create(props: IncidentProps): Promise<Incident> { return this.repo.create(Incident.create(props)) }
  async list(q: PaginationQueryDto<any>): Promise<PaginatedResult<Incident>> { return this.repo.findPaginated(q) }
  async getById(id: string): Promise<Incident> {
    const found = await this.repo.findById(id)
    if (!found) throw new NotFoundException(`Incident ${id} not found`)
    return found
  }
  async update(id: string, dto: IncidentUpdateProps): Promise<Incident> {
    const updated = await this.repo.update(id, dto as Partial<Incident>)
    if (!updated) throw new NotFoundException(`Incident ${id} not found`)
    return updated
  }
  async remove(id: string): Promise<Incident> {
    const deleted = await this.repo.delete(id)
    if (!deleted) throw new NotFoundException(`Incident ${id} not found`)
    return deleted
  }
}
