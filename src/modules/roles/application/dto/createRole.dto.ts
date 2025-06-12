import {
  IsString,
  IsOptional,
  IsBoolean,
  ValidateNested,
  IsArray,
  IsNumber,
  IsObject,
  MinLength
} from 'class-validator';
import { Type } from 'class-transformer';

type Permissions = boolean | Map<string, Permissions>;

export class CreateRoleDto {
  @IsString()
  @MinLength(5, {message: "El nombre debe ser mayor a 5 caracteres"})
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  editable?: boolean;

  // @IsOptional()
  @IsNumber()
  type?: number;

  @IsArray()
  permissions: string[];
}
