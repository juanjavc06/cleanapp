import {
  IsString,
  IsOptional,
  IsBoolean,
  ValidateNested,
  IsArray,
  IsNumber,
  IsObject
} from 'class-validator';
import { Type } from 'class-transformer';

type Permissions = boolean | Map<string, Permissions>;

export class CreateRoleDto {
  @IsString()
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
