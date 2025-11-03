import { IsMongoId, IsOptional, IsString } from 'class-validator';

export class UpdateViewTemplateDto {
  @IsOptional()
  @IsMongoId()
  project_id?: string;

  @IsOptional()
  @IsMongoId()
  view_template_id?: string;

  @IsOptional()
  columns?: any;

  @IsOptional()
  sorts?: any;

  @IsOptional()
  @IsString()
  filters?: string;
}
