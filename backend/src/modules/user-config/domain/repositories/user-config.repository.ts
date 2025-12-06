import { UserConfig } from '../entities/user-config.entity'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'

export abstract class UserConfigRepository {
  abstract create(doc: UserConfig): Promise<UserConfig>
  abstract findAll(): Promise<UserConfig[]>
  abstract findPaginated(query: PaginationQueryDto<any>): Promise<PaginatedResult<UserConfig>>
  abstract findById(id: string): Promise<UserConfig | null>
  abstract findByUserId(userId: string): Promise<UserConfig | null>
  abstract update(id: string, data: Partial<UserConfig>): Promise<UserConfig | null>
  abstract delete(id: string): Promise<UserConfig | null>
}
