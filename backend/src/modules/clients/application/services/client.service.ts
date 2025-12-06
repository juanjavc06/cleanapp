import { Injectable, NotFoundException } from '@nestjs/common'
import { UserService } from 'src/modules/users/application/services/user.service'
import { User } from 'src/modules/users/domain/entities/user.entity'

export type PublicUser = Omit<User, 'password'>

function toPublicUser(u: User): PublicUser {
  const { password, ...rest } = u as any
  return rest as PublicUser
}

@Injectable()
export class ClientService {
  constructor(private readonly users: UserService) {}

  async getClientUserCopy(userId: string): Promise<PublicUser> {
    const user = await this.users.findUserById(userId)
    if (!user) throw new NotFoundException(`User ${userId} not found`)
    return toPublicUser(user)
  }
}
