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

  @IsOptional()
  @ValidateNested()
  @Type(() => FileMetaDto)
  avatar?: FileMetaDto;

  @IsString()
  color: string;

  @IsString()
  rolId: string;
}



