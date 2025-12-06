import { Controller, Post, Get, Delete, Param, Body, Query } from '@nestjs/common'
import { ChatService } from '../../application/services/chat.service'
import { ChatMessage } from '../../domain/entities/chat-message.entity'
import { ChatMessageProps } from '../../domain/interfaces/chat-message-props.interface'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'

@Controller('chat')
export class ChatController {
  constructor(private readonly service: ChatService) {}

  @Post('messages')
  async send(@Body() dto: ChatMessageProps): Promise<ChatMessage> {
    return this.service.send(dto)
  }

  @Get('messages')
  async list(@Query() q: PaginationQueryDto<any>): Promise<PaginatedResult<ChatMessage>> {
    return this.service.list(q)
  }

  @Get('orders/:orderId/messages')
  async listByOrder(
    @Param('orderId') orderId: string,
    @Query() q: PaginationQueryDto<any>,
  ): Promise<PaginatedResult<ChatMessage>> {
    return this.service.listByOrder(orderId, q)
  }

  @Get('messages/:id')
  async get(@Param('id') id: string): Promise<ChatMessage> {
    return this.service.getById(id)
  }

  @Delete('messages/:id')
  async remove(@Param('id') id: string): Promise<ChatMessage> {
    return this.service.remove(id)
  }
}
