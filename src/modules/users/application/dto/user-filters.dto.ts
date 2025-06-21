import { IsOptional, IsString, IsBoolean } from 'class-validator';
import { BaseFilterDto } from 'src/shared/application/dtos/base-filter.dto';

export class UserFiltersDto extends BaseFilterDto {
  @IsOptional()
  @IsString()
  rolId?: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
