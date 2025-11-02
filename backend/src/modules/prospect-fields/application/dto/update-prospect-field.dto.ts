import { IsOptional, IsString, IsEnum } from 'class-validator';
import { FieldType } from '../enums/field-type.enum';

export class UpdateProspectFieldDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEnum(FieldType)
  type?: FieldType;

  @IsOptional()
  @IsString()
  label?: string;
}
