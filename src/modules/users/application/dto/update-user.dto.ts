import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';
import { IsOptional, IsString, ValidateNested } from 'class-validator';
import { plainToInstance, Transform, Type } from 'class-transformer';
import { File } from 'src/modules/storage/domain/entities/file.entity';
import { FileMetaDto } from 'src/shared/application/dtos/file-meta.dto';




export class UpdateUserDto extends PartialType(CreateUserDto) {

    @Transform(
        ({ value }) => {
            if (!value) return undefined;

            // 1. Si viene como string → parsea
            const plain = typeof value === 'string' ? JSON.parse(value) : value;

            // 2. Convierte al DTO y descarta claves que no existan en él
            return plainToInstance(FileMetaDto, plain, {
                // excludeExtraneousValues: true,  // 🔑 borra extras
            });
        },
        { toClassOnly: true }
    )
    @IsOptional()
    @ValidateNested()
    @Type(() => FileMetaDto)
    avatar?: FileMetaDto;// opcional para no forzarlo en todos los requests
}
