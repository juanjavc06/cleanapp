import { IsString, IsArray } from 'class-validator';

export class CreateFieldTemplateDto {
  @IsString()
  name: string;

  @IsArray()
  fieldIds: string[];
}
