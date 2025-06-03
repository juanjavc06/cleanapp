import { File } from '../entities/file.entity';

export interface FileRepositoryInterface {
    create(file: File): Promise<File>;
    findById(id: string): Promise<File | null>;
    update(id: string, data: Partial<File>): Promise<File | null>;
    delete(id: string): Promise<File | null>;
}
