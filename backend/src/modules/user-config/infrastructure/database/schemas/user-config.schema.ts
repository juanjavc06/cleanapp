import { Schema } from 'mongoose'

export const UserConfigSchema = new Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    identityDocs: [
      {
        type: { type: String, enum: ['INE', 'PASS', 'ID'] },
        number: String,
        expiresAt: Date,
      },
    ],
    account: {
      bankName: String,
      clabeMasked: String,
      holderName: String,
    },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true },
)
