import { FilterQuery } from 'mongoose';
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto';
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto';

export abstract class FieldRepository {
  abstract findAll(filter?: FilterQuery<any>): Promise<any[]>;
  abstract findById(id: string): Promise<any | null>;
  abstract create(data: any): Promise<any>;
  abstract update(id: string, data: any): Promise<any | null>;
  abstract delete(id: string): Promise<void>;
  abstract findPaginated(query: PaginationQueryDto<any>): Promise<PaginatedResult<any>>;
}
