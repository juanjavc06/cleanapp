
import type { File } from 'src/modules/storage/domain/entities/file.entity';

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
