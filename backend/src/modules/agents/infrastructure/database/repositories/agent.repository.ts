import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { Agent } from '../../../domain/entities/agent.entity'
import { AgentRepository } from '../../../domain/repositories/agent.repository'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'
import { prepareSortArgument } from 'src/shared/utils/convert-sort-array'

@Injectable()
export class MongoAgentRepository implements AgentRepository {
  constructor(@InjectModel('Agent') private agentModel: Model<Agent>) {}

  async create(agent: Agent): Promise<Agent> {
    const created = new this.agentModel(agent)
    return created.save()
  }

  async findAll(): Promise<Agent[]> {
    return this.agentModel.find()
  }

  async findPaginated(query: PaginationQueryDto<any>): Promise<PaginatedResult<Agent>> {
    const { page = 1, limit = 10, search, sorts, filters = {} } = query

    const mongoFilters: any = { ...filters }
    if (search) {
      const regex = new RegExp(search, 'i')
      mongoFilters.$or = [{ name: regex }]
    }

    const sortArg = prepareSortArgument(sorts)
    const [data, total = 0] = await Promise.all([
      this.agentModel.find(mongoFilters).sort(sortArg).skip((page - 1) * limit).limit(limit),
      this.agentModel.countDocuments(mongoFilters),
    ])

    return {
      data,
      meta: {
        total,
        limit,
        pages: Math.ceil(total / limit),
        page,
      },
    }
  }

  async findById(id: string): Promise<Agent | null> {
    return this.agentModel.findById(id)
  }

  async update(id: string, data: Partial<Agent>): Promise<Agent | null> {
    return this.agentModel.findByIdAndUpdate(id, data, { new: true })
  }

  async delete(id: string): Promise<Agent | null> {
    return this.agentModel.findByIdAndDelete(id)
  }
}
