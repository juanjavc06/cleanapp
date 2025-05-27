import {
    IsString,
    IsOptional,
    IsBoolean,
    ValidateNested,
    IsArray,
    IsNumber
  } from 'class-validator';
  import { Type } from 'class-transformer';
  
  export class CreatePermissionDto {
    @IsString()
    name: string;
  
    @IsString()
    title: string;
  
    @IsOptional()
    @IsString()
    description?: string;
  
    @IsOptional()
    @IsBoolean()
    editable?: boolean;
  
    @IsOptional()
    type?: number;
  
    @IsArray()
    @IsString({ each: true })
    required?: string[];
  
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreatePermissionDto)
    permissions?: CreatePermissionDto[];
  }
  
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
  
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreatePermissionDto)
    permissions?: CreatePermissionDto[];
  }
  