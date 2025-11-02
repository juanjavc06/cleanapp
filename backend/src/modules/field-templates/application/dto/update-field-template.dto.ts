import { IsOptional, IsString, IsArray } from 'class-validator';

export class UpdateFieldTemplateDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsArray()
  fieldIds?: string[];
}
