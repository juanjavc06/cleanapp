import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { Service } from '../../../domain/entities/service.entity'
import { ServiceRepository } from '../../../domain/repositories/service.repository'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'
import { prepareSortArgument } from 'src/shared/utils/convert-sort-array'

@Injectable()
export class MongoServiceRepository implements ServiceRepository {
  constructor(@InjectModel('Service') private model: Model<Service>) {}

  async create(doc: Service): Promise<Service> { return new this.model(doc).save() }
  async findAll(): Promise<Service[]> { return this.model.find() }
  async findPaginated(query: PaginationQueryDto<any>): Promise<PaginatedResult<Service>> {
    const { page = 1, limit = 10, search, sorts, filters = {} } = query
    const mongoFilters: any = { ...filters }
    if (search) {
      const regex = new RegExp(search, 'i')
      mongoFilters.$or = [{ key: regex }, { name: regex }]
    }
    const sortArg = prepareSortArgument(sorts)
    const [data, total = 0] = await Promise.all([
      this.model.find(mongoFilters).sort(sortArg).skip((page - 1) * limit).limit(limit),
      this.model.countDocuments(mongoFilters),
    ])
    return { data, meta: { total, limit, pages: Math.ceil(total / limit), page } }
  }
  async findById(id: string) { return this.model.findById(id) }
  async findByKey(key: string) { return this.model.findOne({ key }) }
  async update(id: string, data: Partial<Service>) { return this.model.findByIdAndUpdate(id, data, { new: true }) }
  async delete(id: string) { return this.model.findByIdAndDelete(id) }
}
