import { IsArray, IsMongoId, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class SnapshotItemDto {
  @IsString()
  field_key: string;

  @IsOptional()
  value?: any;
}

export class UpdateLeadDto {
  @IsOptional()
  @IsString()
  uuid?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsMongoId()
  project_id?: string;

  @IsOptional()
  @IsMongoId()
  user_id?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SnapshotItemDto)
  snapshot?: SnapshotItemDto[];
}
