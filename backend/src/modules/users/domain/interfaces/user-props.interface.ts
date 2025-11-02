
import type { File } from 'src/modules/storage/domain/entities/file.entity';
import { FileMetaDto } from 'src/shared/application/dtos/file-meta.dto';

export type UserProps = {

    _id?: string;
    
    name: string;
    familyName: string;

    email: string;
    password: string;
    
    avatar?: File;
    color?: string;

    active?: boolean;

    rol_id: string;
    
}


export type UserUpdateProps = {

    _id?: string;
    
    name?: string | null;
    familyName?: string;

    email?: string;
    password?: string;
    
    avatar?: FileMetaDto;
    color?: string;

    active?: boolean;

    rol_id?: string;
    
}
