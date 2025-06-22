import { IsOptional, IsString } from 'class-validator';
import { BaseFilterDto } from 'src/shared/application/dtos/base-filter.dto';

export class RoleFiltersDto extends BaseFilterDto {
  @IsOptional()
  @IsString()
  type?: string;

  // @IsOptional()
  // @IsString()
  // search?: string;
}
