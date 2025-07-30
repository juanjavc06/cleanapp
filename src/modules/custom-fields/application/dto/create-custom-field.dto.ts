import { IsString, IsOptional } from 'class-validator';

export class CreateCustomFieldDto {
  @IsString()
  prospectId: string;

  @IsString()
  fieldId: string;

  @IsOptional()
  value?: any;
}
