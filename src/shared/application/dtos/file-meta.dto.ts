import { IsNumber, IsOptional, IsString } from 'class-validator';

export class FileMetaDto {
    @IsOptional()
    @IsString()
    id?: string;

    @IsString()
    bucket: string;

    @IsString()
    key: string;

    @IsString()
    originalName: string;

    @IsString()
    extension: string;

    @IsNumber()
    size: number;

    @IsString()
    url: string;
}
