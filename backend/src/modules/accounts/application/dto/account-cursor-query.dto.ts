import { IsMongoId, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class AccountCursorQueryDto {
  @IsOptional()
  @IsNumber()
  @Min(1)
  limit?: number;

  @IsOptional()
  @IsString()
  after?: string | null;

  @IsOptional()
  filters?: Record<string, any>;
}
