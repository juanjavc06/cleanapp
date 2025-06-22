import { IsOptional, IsNumber, IsString, IsEnum, ValidateNested, IsObject, IsArray } from 'class-validator';
import { Type } from 'class-transformer';
import { SortOrder } from 'mongoose';



export class PaginationQueryDto<TFilters = Record<string, any>, TSort = Record<string, number>,> {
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
  sorts: Record<string, SortOrder>[] | [string, SortOrder][] ;

  @Type(() => Object)
  @IsOptional()
  @ValidateNested()

  filters?: TFilters;
}
