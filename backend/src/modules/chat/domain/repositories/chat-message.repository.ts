import { ChatMessage } from '../entities/chat-message.entity'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'

export abstract class ChatMessageRepository {
  abstract create(doc: ChatMessage): Promise<ChatMessage>
  abstract findPaginated(query: PaginationQueryDto<any>): Promise<PaginatedResult<ChatMessage>>
  abstract findById(id: string): Promise<ChatMessage | null>
  abstract findByOrder(orderId: string, query: PaginationQueryDto<any>): Promise<PaginatedResult<ChatMessage>>
  abstract delete(id: string): Promise<ChatMessage | null>
}
