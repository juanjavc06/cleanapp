import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { UserConfig } from '../../../domain/entities/user-config.entity'
import { UserConfigRepository } from '../../../domain/repositories/user-config.repository'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'
import { prepareSortArgument } from 'src/shared/utils/convert-sort-array'

@Injectable()
export class MongoUserConfigRepository implements UserConfigRepository {
  constructor(@InjectModel('UserConfig') private model: Model<UserConfig>) {}

  async create(doc: UserConfig): Promise<UserConfig> { return new this.model(doc).save() }
  async findAll(): Promise<UserConfig[]> { return this.model.find() }
  async findPaginated(query: PaginationQueryDto<any>): Promise<PaginatedResult<UserConfig>> {
    const { page = 1, limit = 10, search, sorts, filters = {} } = query
    const mongoFilters: any = { ...filters }
    if (search) {
      const regex = new RegExp(search, 'i')
      mongoFilters.$or = [{ 'account.bankName': regex }, { 'identityDocs.number': regex }]
    }
    const sortArg = prepareSortArgument(sorts)
    const [data, total = 0] = await Promise.all([
      this.model.find(mongoFilters).sort(sortArg).skip((page - 1) * limit).limit(limit),
      this.model.countDocuments(mongoFilters),
    ])
    return { data, meta: { total, limit, pages: Math.ceil(total / limit), page } }
  }
  async findById(id: string) { return this.model.findById(id) }
  async findByUserId(userId: string) { return this.model.findOne({ userId }) }
  async update(id: string, data: Partial<UserConfig>) { return this.model.findByIdAndUpdate(id, data, { new: true }) }
  async delete(id: string) { return this.model.findByIdAndDelete(id) }
}
