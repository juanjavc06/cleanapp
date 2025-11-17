import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator'

export class CreateProjectCategoryDto {
  @IsString()
  @MaxLength(120)
  name!: string

  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string

  @IsBoolean()
  @IsOptional()
  active?: boolean
}
