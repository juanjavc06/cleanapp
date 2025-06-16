import { IsString, IsNotEmpty } from 'class-validator';

export class UpdateFileDto {

    // - `file` – Archivo actualizado.
    file: Express.Multer.File;

    // - `id` – Identificador del archivo a modificar.
    @IsString()
    @IsNotEmpty()
    id: string;

    // - `bucket` – Bucket en el que se almacenará el nuevo archivo.
    @IsString()
    @IsNotEmpty()
    bucket: string;

    // - `bucket` – Bucket en el que se almacenará el nuevo archivo.
    @IsString()
    @IsNotEmpty()
    pathUrl: string;
}
