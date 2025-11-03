import { IsMongoId, IsOptional } from 'class-validator';

export class CreateMaterialViewDto {
  @IsMongoId()
  view_id: string;

  @IsOptional()
  snapshot?: any;
}
