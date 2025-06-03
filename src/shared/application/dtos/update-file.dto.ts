import { IsString, IsNotEmpty } from 'class-validator';

export class UpdateFileDto {
    file: Express.Multer.File;

    @IsString()
    @IsNotEmpty()
    id: string;

    @IsString()
    @IsNotEmpty()
    bucket: string;
}
