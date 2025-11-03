import { IsArray, IsEnum, IsMongoId, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { FieldTypeEnum } from '../../domain/enums/field-type.enum';

import { ValidatorDto } from './validator.dto';
import { OptionDto } from './option.dto';

export class UpdateFieldDefinitionDto {
  @IsOptional()
  @IsMongoId()
  project_id?: string;

  @IsOptional()
  @IsString()
  key?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEnum(FieldTypeEnum)
  type?: FieldTypeEnum;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ValidatorDto)
  validator?: ValidatorDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OptionDto)
  options?: OptionDto[];
}
