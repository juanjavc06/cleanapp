import { IsArray, IsNumber, IsOptional, IsString } from 'class-validator';

export class FileMetaDto {
    @IsOptional()
    @IsString()
    _id?: string;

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

    @IsArray()
    @IsOptional()
    history?: [];

    @IsString()
    @IsOptional()
    createdAt: string;
    // @()
    @IsString()
    @IsOptional()
    updatedAt: string;
}
