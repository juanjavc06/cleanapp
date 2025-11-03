import { FilterQuery } from 'mongoose';
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto';
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto';
import { Field } from '../entities/field.entity';

export abstract class FieldRepository {
  abstract findAll(filter?: FilterQuery<any>): Promise<Field[]>;
  abstract findById(id: string): Promise<Field | null>;
  abstract create(data: any): Promise<Field>;
  abstract update(id: string, data: any): Promise<Field | null>;
  abstract delete(id: string): Promise<Field | null>;
  abstract findPaginated(query: PaginationQueryDto<any>): Promise<PaginatedResult<Field>>;
}
