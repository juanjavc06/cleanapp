import { Schema } from 'mongoose'

export const ChatMessageSchema = new Schema(
  {
    orderId: { type: String, required: true, index: true },
    fromUserId: { type: String, required: true, index: true },
    toUserId: { type: String, required: true, index: true },
    content: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
)
