import { IsArray, IsMongoId, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class AccountSnapshotItemDto {
  @IsString()
  @IsOptional()
  field_key?: string;

  @IsOptional()
  value?: any;
}

export class UpdateAccountDto {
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
  @Type(() => AccountSnapshotItemDto)
  snapshot?: AccountSnapshotItemDto[];
}
