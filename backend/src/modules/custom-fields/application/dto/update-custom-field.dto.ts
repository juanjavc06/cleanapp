import { IsOptional, IsString } from 'class-validator';

export class UpdateCustomFieldDto {
  @IsOptional()
  @IsString()
  prospectId?: string;

  @IsOptional()
  @IsString()
  fieldId?: string;

  @IsOptional()
  value?: any;
}
