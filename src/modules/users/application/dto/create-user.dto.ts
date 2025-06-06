import {
  IsString,
  IsOptional,
  IsBoolean,
  ValidateNested,
  IsArray,
  IsNumber,
  IsObject,
  IsEmail,
  isObject,
} from 'class-validator';
import { Type } from 'class-transformer';

type Permissions = boolean | Map<string, Permissions>;

export class CreateUserDto {
  @IsString()
  name: string;

  @IsString()
  familyName: string;

  @IsEmail()
  @IsString()
  email: string;

  @IsString()
  password: string;

  @IsOptional()
  avatar?: any;

  @IsString()
  color: string;

  @IsString()
  rolId: string;
}



