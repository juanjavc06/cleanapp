import {IsOptional, IsBoolean, IsString} from "class-validator";
import {BaseFilterDto} from "src/shared/application/dtos/base-filter.dto";

export class ProjectFilterDto extends BaseFilterDto {
    @IsOptional()
    @IsBoolean()
    active?: boolean;

    @IsOptional()
    @IsString()
    name?: string;
}