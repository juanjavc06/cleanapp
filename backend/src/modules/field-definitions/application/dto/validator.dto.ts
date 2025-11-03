
import { IsOptional, } from 'class-validator';

export class ValidatorDto {
  @IsOptional()
  params?: any;

  @IsOptional()
  enabled?: boolean;
}

