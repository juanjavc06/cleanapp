import { IsOptional, IsBoolean, IsString } from "class-validator";
import { BaseFilterDto } from "src/shared/application/dtos/base-filter.dto";

export class ProjectFilterDto extends BaseFilterDto {
	@IsOptional()
	@IsBoolean()
	active?: boolean;

	@IsOptional()
	@IsString()
	name?: string;

	// Permite filtrar explícitamente si un proyecto es plantilla o no
	// Si no se envía, el repositorio aplicará por defecto isTemplate: false
	@IsOptional()
	@IsBoolean()
	isTemplate?: boolean;
}