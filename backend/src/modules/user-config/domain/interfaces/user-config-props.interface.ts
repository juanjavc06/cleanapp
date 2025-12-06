export interface IdentityDoc {
  type: 'INE' | 'PASS' | 'ID'
  number: string
  expiresAt?: Date
}

export interface AccountData {
  bankName?: string
  clabeMasked?: string
  holderName?: string
}

export interface UserConfigProps {
  _id?: string
  userId: string
  identityDocs?: IdentityDoc[]
  account?: AccountData
  verified?: boolean
}

export interface UserConfigUpdateProps {
  identityDocs?: IdentityDoc[]
  account?: AccountData
  verified?: boolean
}
