import { IsBoolean, IsMongoId, IsOptional, IsString } from 'class-validator';

export class UpdateFieldDto {
  @IsOptional()
  @IsMongoId()
  project_id?: string;

  @IsOptional()
  @IsString()
  field_key?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  order?: string;

  @IsOptional()
  @IsBoolean()
  visible?: boolean;

  @IsOptional()
  @IsBoolean()
  required?: boolean;

  @IsOptional()
  @IsBoolean()
  readonly?: boolean;

  @IsOptional()
  defaultValue?: any;

  @IsOptional()
  @IsBoolean()
  indexed?: boolean;

  @IsOptional()
  @IsBoolean()
  unique_per_project?: boolean;
}
