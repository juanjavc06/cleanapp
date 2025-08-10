import { IsOptional, IsNumber, IsString, IsEnum, ValidateNested, IsObject, IsArray } from 'class-validator';
import { Type } from 'class-transformer';
import type { SortOrder } from 'mongoose';



export class PaginationQueryDto<TFilters = Record<string, any>, TSort = Record<string, SortOrder>[] | [string, SortOrder][]> {
  @Type(() => Number)
  @IsOptional()
  @IsNumber()
  page?: number = 1;

  @Type(() => Number)
  @IsOptional()
  @IsNumber()
  limit?: number = 10;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsArray()
  sorts?: TSort;

  @IsOptional()
  filters?: TFilters[];
}

export type { SortOrder };
