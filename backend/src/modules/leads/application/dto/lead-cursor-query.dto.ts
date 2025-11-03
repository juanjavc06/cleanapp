import { IsMongoId, IsNumber, IsObject, IsOptional, IsString, Min } from 'class-validator';

export class LeadCursorQueryDto {
  @IsOptional()
  @IsNumber()
  @Min(1)
  limit?: number;

  @IsOptional()
  @IsString()
  after?: string | null;

  @IsOptional()
  @IsObject()
  filters?: Record<string, any>;
}
