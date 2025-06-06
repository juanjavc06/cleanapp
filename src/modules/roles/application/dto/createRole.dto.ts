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
  @MinLength(5, {message: "Debe de ingresar un nombre"})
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

  // @IsObject()
  permissions: string[];
}
