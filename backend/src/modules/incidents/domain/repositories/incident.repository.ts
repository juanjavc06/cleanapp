import { Incident } from '../entities/incident.entity'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'

export abstract class IncidentRepository {
  abstract create(doc: Incident): Promise<Incident>
  abstract findAll(): Promise<Incident[]>
  abstract findPaginated(query: PaginationQueryDto<any>): Promise<PaginatedResult<Incident>>
  abstract findById(id: string): Promise<Incident | null>
  abstract update(id: string, data: Partial<Incident>): Promise<Incident | null>
  abstract delete(id: string): Promise<Incident | null>
}
