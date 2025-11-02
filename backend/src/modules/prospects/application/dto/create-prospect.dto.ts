import { IsOptional, IsString, IsObject } from 'class-validator';

export class CreateProspectDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsObject()
  fields?: Record<string, unknown>;
}
