import { ChatMessageProps } from '../interfaces/chat-message-props.interface'

export class ChatMessage {
  constructor(
    public _id: string,
    public orderId: string,
    public fromUserId: string,
    public toUserId: string,
    public content: string,
    public createdAt: Date | undefined,
  ) {}

  static create(props: ChatMessageProps): ChatMessage {
    return new ChatMessage(
      props._id!,
      props.orderId,
      props.fromUserId,
      props.toUserId,
      props.content,
      props.createdAt,
    )
  }
}
