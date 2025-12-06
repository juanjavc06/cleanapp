import { Injectable, ConflictException, NotFoundException } from '@nestjs/common'
import { UserConfig } from '../../domain/entities/user-config.entity'
import { UserConfigRepository } from '../../domain/repositories/user-config.repository'
import { UserConfigProps, UserConfigUpdateProps } from '../../domain/interfaces/user-config-props.interface'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'

@Injectable()
export class UserConfigService {
  constructor(private readonly repo: UserConfigRepository) {}

  async create(props: UserConfigProps): Promise<UserConfig> {
    const exists = await this.repo.findByUserId(props.userId)
    if (exists) throw new ConflictException('UserConfig already exists for user')
    return this.repo.create(UserConfig.create(props))
  }

  async list(q: PaginationQueryDto<any>): Promise<PaginatedResult<UserConfig>> {
    return this.repo.findPaginated(q)
  }

  async getById(id: string): Promise<UserConfig> {
    const found = await this.repo.findById(id)
    if (!found) throw new NotFoundException(`UserConfig ${id} not found`)
    return found
  }

  async getByUserId(userId: string): Promise<UserConfig> {
    const found = await this.repo.findByUserId(userId)
    if (!found) throw new NotFoundException(`UserConfig for user ${userId} not found`)
    return found
  }

  async update(id: string, dto: UserConfigUpdateProps): Promise<UserConfig> {
    const updated = await this.repo.update(id, dto as Partial<UserConfig>)
    if (!updated) throw new NotFoundException(`UserConfig ${id} not found`)
    return updated
  }

  async remove(id: string): Promise<UserConfig> {
    const deleted = await this.repo.delete(id)
    if (!deleted) throw new NotFoundException(`UserConfig ${id} not found`)
    return deleted
  }
}
