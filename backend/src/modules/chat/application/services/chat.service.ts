import { Injectable, NotFoundException } from '@nestjs/common'
import { ChatMessage } from '../../domain/entities/chat-message.entity'
import { ChatMessageRepository } from '../../domain/repositories/chat-message.repository'
import { ChatMessageProps } from '../../domain/interfaces/chat-message-props.interface'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'

@Injectable()
export class ChatService {
  constructor(private readonly repo: ChatMessageRepository) {}

  async send(dto: ChatMessageProps): Promise<ChatMessage> {
    return this.repo.create(ChatMessage.create(dto))
  }

  async list(q: PaginationQueryDto<any>): Promise<PaginatedResult<ChatMessage>> {
    return this.repo.findPaginated(q)
  }

  async listByOrder(orderId: string, q: PaginationQueryDto<any>): Promise<PaginatedResult<ChatMessage>> {
    return this.repo.findByOrder(orderId, q)
  }

  async getById(id: string): Promise<ChatMessage> {
    const found = await this.repo.findById(id)
    if (!found) throw new NotFoundException(`ChatMessage ${id} not found`)
    return found
  }

  async remove(id: string): Promise<ChatMessage> {
    const deleted = await this.repo.delete(id)
    if (!deleted) throw new NotFoundException(`ChatMessage ${id} not found`)
    return deleted
  }
}
