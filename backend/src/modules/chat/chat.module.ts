import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { ChatMessageSchema } from './infrastructure/database/schemas/chat-message.schema'
import { ChatController } from './presentation/controllers/chat.controller'
import { ChatService } from './application/services/chat.service'
import { ChatMessageRepository } from './domain/repositories/chat-message.repository'
import { MongoChatMessageRepository } from './infrastructure/database/repositories/chat-message.repository'

@Module({
  imports: [MongooseModule.forFeature([{ name: 'ChatMessage', schema: ChatMessageSchema }])],
  controllers: [ChatController],
  providers: [ChatService, { provide: ChatMessageRepository, useClass: MongoChatMessageRepository }],
  exports: [ChatService, ChatMessageRepository],
})
export class ChatModule {}
