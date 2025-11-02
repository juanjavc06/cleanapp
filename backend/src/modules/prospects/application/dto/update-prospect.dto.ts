import { IsOptional, IsString, IsObject } from 'class-validator';

export class UpdateProspectDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsObject()
  fields?: Record<string, unknown>;
}
