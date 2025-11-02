import { IsString, IsOptional, IsEnum } from 'class-validator';
import { FieldType } from '../enums/field-type.enum';

export class CreateProspectFieldDto {
  @IsString()
  name: string;

  @IsEnum(FieldType)
  type: FieldType;

  @IsOptional()
  @IsString()
  label?: string;
}
