import { FilterQuery } from 'mongoose';
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto';
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto';
import { FieldDefinition } from '../entities/field-definition.entity';

export abstract class FieldDefinitionRepository {
  abstract findAll(filter?: FilterQuery<any>): Promise<FieldDefinition[]>;
  abstract findById(id: string): Promise<FieldDefinition | null>;
  abstract create(data: any): Promise<FieldDefinition>;
  abstract update(id: string, data: any): Promise<FieldDefinition | null>;
  abstract delete(id: string): Promise<FieldDefinition | null>;
  abstract findPaginated(query: PaginationQueryDto<any>): Promise<PaginatedResult<FieldDefinition>>;
}
