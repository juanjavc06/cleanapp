import { FileStorageInterface } from '../../application/interfaces/file-storage.interface';
import { FileMetaVO } from 'src/shared/value-object/file-meta.vo';
import { randomUUID } from 'crypto';
import { File } from '../../domain/entities/file.entity';

export class InMemoryStorageAdapter implements FileStorageInterface {
    private store = new Map<string, Buffer>();
    private readonly bucketName = process.env.STORAGE_BUCKET || 'files';

    async uploadFile(
        file: Express.Multer.File,
        bucket: string,
        url: string,
        key?: string,
    ): Promise<FileMetaVO> {
        const storedKey = key ?? randomUUID();
        const finalKey = bucket ? `${bucket}/${storedKey}` : storedKey;


        console.log("file", file);
        this.store.set(`${this.bucketName}:${finalKey}`, file.buffer);
        return {
            bucket,
            key: storedKey,
            originalName: file.originalname,
            extension: file.originalname.split('.').pop() || '',
            size: file.size,
            url,
        };
    }

    async deleteFile(bucket: string, key: string): Promise<void> {
        const finalKey = bucket ? `${bucket}/${key}` : key;
        this.store.delete(`${this.bucketName}:${finalKey}`);
        return;
    }

    async getFile(bucket: string, key: string): Promise<Buffer> {
        const finalKey = bucket ? `${bucket}/${key}` : key;
        return this.store.get(`${this.bucketName}:${finalKey}`) ?? Buffer.from('');
    }
}
