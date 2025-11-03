import { IsArray, IsMongoId, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class SnapshotItemDto {
  @IsString()
  field_key: string;

  @IsOptional()
  value?: any;
}

export class CreateLeadDto {
  @IsString()
  uuid: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsMongoId()
  project_id: string;

  @IsMongoId()
  user_id: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SnapshotItemDto)
  snapshot?: SnapshotItemDto[];
}
