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

  @IsString()
  avatar: string;

  @IsString()
  color: string;

  @IsObject()
  rolId: string;
}



