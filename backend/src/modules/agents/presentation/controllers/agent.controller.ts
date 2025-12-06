import { Controller, Get, Param, Post, Body, Patch, Delete, Query } from '@nestjs/common'
import { AgentService } from '../../application/services/agent.service'
import { Agent } from '../../domain/entities/agent.entity'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'
import { AgentProps, AgentUpdateProps } from '../../domain/interfaces/agent-props.interface'

@Controller('agents')
export class AgentController {
  constructor(private readonly agents: AgentService) {}

  @Post()
  async create(@Body() dto: AgentProps): Promise<Agent> {
    return this.agents.create(dto)
  }

  @Get()
  async list(@Query() query: PaginationQueryDto<any>): Promise<PaginatedResult<Agent>> {
    return this.agents.getAgents(query)
  }

  @Get(':id')
  async getById(@Param('id') id: string): Promise<Agent> {
    return this.agents.findById(id)
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: AgentUpdateProps): Promise<Agent | null> {
    return this.agents.update(id, dto)
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<Agent | null> {
    return this.agents.delete(id)
  }
}
