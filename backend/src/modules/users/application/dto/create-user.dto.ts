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
import { FileMetaDto } from 'src/shared/application/dtos/file-meta.dto';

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

  @ValidateNested()
  @Type(() => FileMetaDto)
  @IsOptional()
  avatar?: FileMetaDto;

  @IsString()
  @IsOptional()
  color: string;

  @Type(() => Boolean)
  @IsBoolean()
  @IsOptional()
  active: boolean;

  @IsString()
  rol_id: string;
}



