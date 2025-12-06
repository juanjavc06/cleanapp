import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { ChatMessage } from '../../../domain/entities/chat-message.entity'
import { ChatMessageRepository } from '../../../domain/repositories/chat-message.repository'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'
import { prepareSortArgument } from 'src/shared/utils/convert-sort-array'

@Injectable()
export class MongoChatMessageRepository implements ChatMessageRepository {
  constructor(@InjectModel('ChatMessage') private model: Model<ChatMessage>) {}

  async create(doc: ChatMessage): Promise<ChatMessage> { return new this.model(doc).save() }

  async findPaginated(query: PaginationQueryDto<any>): Promise<PaginatedResult<ChatMessage>> {
    const { page = 1, limit = 20, search, sorts, filters = {} } = query
    const mongoFilters: any = { ...filters }
    if (search) {
      const regex = new RegExp(search, 'i')
      mongoFilters.$or = [{ content: regex }]
    }
    const sortArg = prepareSortArgument(sorts)
    const [data, total = 0] = await Promise.all([
      this.model.find(mongoFilters).sort(sortArg).skip((page - 1) * limit).limit(limit),
      this.model.countDocuments(mongoFilters),
    ])
    return { data, meta: { total, limit, pages: Math.ceil(total / limit), page } }
  }

  async findByOrder(orderId: string, query: PaginationQueryDto<any>): Promise<PaginatedResult<ChatMessage>> {
    const { page = 1, limit = 20, search, sorts, filters = {} } = query
    const mongoFilters: any = { ...(filters as any), orderId }
    if (search) {
      const regex = new RegExp(search, 'i')
      mongoFilters.$or = [{ content: regex }]
    }
    const sortArg = prepareSortArgument(sorts)
    const [data, total = 0] = await Promise.all([
      this.model.find(mongoFilters).sort(sortArg).skip((page - 1) * limit).limit(limit),
      this.model.countDocuments(mongoFilters),
    ])
    return { data, meta: { total, limit, pages: Math.ceil(total / limit), page } }
  }

  async findById(id: string): Promise<ChatMessage | null> { return this.model.findById(id) }
  async delete(id: string): Promise<ChatMessage | null> { return this.model.findByIdAndDelete(id) }
}
