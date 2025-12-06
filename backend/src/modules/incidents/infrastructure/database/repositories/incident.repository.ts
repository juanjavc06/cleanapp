import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { Incident } from '../../../domain/entities/incident.entity'
import { IncidentRepository } from '../../../domain/repositories/incident.repository'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'
import { prepareSortArgument } from 'src/shared/utils/convert-sort-array'

@Injectable()
export class MongoIncidentRepository implements IncidentRepository {
  constructor(@InjectModel('Incident') private model: Model<Incident>) {}

  async create(doc: Incident): Promise<Incident> { return new this.model(doc).save() }
  async findAll(): Promise<Incident[]> { return this.model.find() }
  async findPaginated(query: PaginationQueryDto<any>): Promise<PaginatedResult<Incident>> {
    const { page = 1, limit = 10, search, sorts, filters = {} } = query
    const mongoFilters: any = { ...filters }
    if (search) {
      const regex = new RegExp(search, 'i')
      mongoFilters.$or = [{ description: regex }, { resolutionNotes: regex }]
    }
    const sortArg = prepareSortArgument(sorts)
    const [data, total = 0] = await Promise.all([
      this.model.find(mongoFilters).sort(sortArg).skip((page - 1) * limit).limit(limit),
      this.model.countDocuments(mongoFilters),
    ])
    return { data, meta: { total, limit, pages: Math.ceil(total / limit), page } }
  }
  async findById(id: string) { return this.model.findById(id) }
  async update(id: string, data: Partial<Incident>) { return this.model.findByIdAndUpdate(id, data, { new: true }) }
  async delete(id: string) { return this.model.findByIdAndDelete(id) }
}
