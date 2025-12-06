import { Injectable, NotFoundException } from '@nestjs/common'
import { UserService } from 'src/modules/users/application/services/user.service'
import { User } from 'src/modules/users/domain/entities/user.entity'
import { Agent } from '../../domain/entities/agent.entity'
import { AgentRepository } from '../../domain/repositories/agent.repository'
import { AgentProps, AgentUpdateProps } from '../../domain/interfaces/agent-props.interface'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'

export type PublicUser = Omit<User, 'password'>

function toPublicUser(u: User): PublicUser {
  const { password, ...rest } = u as any
  return rest as PublicUser
}

@Injectable()
export class AgentService {
  constructor(
    private readonly users: UserService,
    private readonly repo: AgentRepository,
  ) {}

  async getAgentUserCopy(userId: string): Promise<PublicUser> {
    const user = await this.users.findUserById(userId)
    if (!user) throw new NotFoundException(`User ${userId} not found`)
    return toPublicUser(user)
  }

  async create(props: AgentProps): Promise<Agent> {
    const toCreate = Agent.create(props)
    return this.repo.create(toCreate)
  }

  async getAgents(query: PaginationQueryDto<any>): Promise<PaginatedResult<Agent>> {
    return this.repo.findPaginated(query)
  }

  async findById(id: string): Promise<Agent> {
    const found = await this.repo.findById(id)
    if (!found) throw new NotFoundException(`Agent ${id} not found`)
    return found
  }

  async update(id: string, data: AgentUpdateProps): Promise<Agent | null> {
    const updated = await this.repo.update(id, data as Partial<Agent>)
    if (!updated) throw new NotFoundException(`Agent ${id} not found`)
    return updated
  }

  async delete(id: string): Promise<Agent | null> {
    const deleted = await this.repo.delete(id)
    if (!deleted) throw new NotFoundException(`Agent ${id} not found`)
    return deleted
  }
}
