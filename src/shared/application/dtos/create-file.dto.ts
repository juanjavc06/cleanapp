import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateFileDto {
    // The uploaded file will be processed by the controller using Multer
    file: Express.Multer.File;

    @IsString()
    @IsNotEmpty()
    bucket: string;

    @IsString()
    @IsNotEmpty()
    path: string;

    @IsString()
    @IsNotEmpty()
    pathUrl: string;
}
