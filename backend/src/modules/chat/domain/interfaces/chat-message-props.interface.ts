export interface ChatMessageProps {
  _id?: string
  orderId: string
  fromUserId: string
  toUserId: string
  content: string
  createdAt?: Date
}

export interface ChatMessageUpdateProps {
  content?: string
}
