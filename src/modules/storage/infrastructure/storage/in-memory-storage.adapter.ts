import { FileStorageInterface } from '../../application/interfaces/file-storage.interface';
import { FileMetaVO } from 'src/shared/value-object/file-meta.vo';
import { randomUUID } from 'crypto';
import { File } from '../../domain/entities/file.entity';

export class InMemoryStorageAdapter implements FileStorageInterface {
    private store = new Map<string, Buffer>();

    async uploadFile(file: Express.Multer.File, bucket: string, key?: string): Promise<FileMetaVO> {
        const storedKey = key ?? randomUUID();
        this.store.set(`${bucket}:${storedKey}`, file.buffer);
        return {
            bucket,
            key: storedKey,
            originalName: file.originalname,
            extension: file.originalname.split('.').pop() || '',
            size: file.size,
            url: File.buildUrl(bucket, storedKey),
        };
    }

    async deleteFile(bucket: string, key: string): Promise<void> {
        this.store.delete(`${bucket}:${key}`);
        return;
    }

    async getFile(bucket: string, key: string): Promise<Buffer> {
        return this.store.get(`${bucket}:${key}`) ?? Buffer.from('');
    }
}
