import { IsBoolean, IsMongoId, IsOptional, IsString } from 'class-validator';

export class UpdateViewDto {
  @IsOptional()
  @IsMongoId()
  project_id?: string;

  @IsOptional()
  @IsString()
  filters?: string;

  @IsOptional()
  sorts?: any;

  @IsOptional()
  columns?: any;

  @IsOptional()
  @IsMongoId()
  view_template_id?: string;

  @IsOptional()
  @IsBoolean()
  is_default?: boolean;
}
