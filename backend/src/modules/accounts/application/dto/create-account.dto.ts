import { IsArray, IsMongoId, IsNotEmpty, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class AccountSnapshotItemDto {
  @IsString()
  @IsNotEmpty()
  field_key!: string;

  @IsOptional()
  value?: any;
}

export class CreateAccountDto {
  @IsString()
  @IsNotEmpty()
  uuid!: string;

  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsMongoId()
  project_id!: string;

  @IsMongoId()
  user_id!: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AccountSnapshotItemDto)
  snapshot?: AccountSnapshotItemDto[];
}
