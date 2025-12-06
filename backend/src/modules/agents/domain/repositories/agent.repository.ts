import { Agent } from '../entities/agent.entity'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'

export abstract class AgentRepository {
  abstract create(agent: Agent): Promise<Agent>
  abstract findAll(): Promise<Agent[]>
  abstract findPaginated(query: PaginationQueryDto<any>): Promise<PaginatedResult<Agent>>
  abstract findById(id: string): Promise<Agent | null>
  abstract update(id: string, data: Partial<Agent>): Promise<Agent | null>
  abstract delete(id: string): Promise<Agent | null>
}
