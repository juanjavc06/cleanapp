import { Client } from 'minio';
import { FileStorageInterface } from '../../application/interfaces/file-storage.interface';
import { FileMetaVO } from 'src/shared/value-object/file-meta.vo';
import { randomUUID } from 'crypto';
import { File } from '../../domain/entities/file.entity';

export class MinioStorageAdapter implements FileStorageInterface {
    private client: Client;

    constructor() {
        this.client = new Client({
            endPoint: process.env.MINIO_ENDPOINT || 'localhost',
            port: Number(process.env.MINIO_PORT) || 9000,
            useSSL: false,
            accessKey: process.env.MINIO_ACCESS_KEY || 'minio',
            secretKey: process.env.MINIO_SECRET_KEY || 'minio123',
        });
    }

    private async ensureBucket(bucket: string) {
        const exists = await this.client.bucketExists(bucket);
        if (!exists) await this.client.makeBucket(bucket, '');
    }

    async uploadFile(file: Express.Multer.File, bucket: string, key?: string): Promise<FileMetaVO> {
        const storedKey = key ?? randomUUID();
        try {
            await this.ensureBucket(bucket);
            await this.client.putObject(bucket, storedKey, file.buffer);
            return {
                bucket,
                key: storedKey,
                originalName: file.originalname,
                extension: file.originalname.split('.').pop() || '',
                size: file.size,
                url: File.buildUrl(bucket, storedKey),
            };
        } catch (error) {
            console.error('Minio upload error', error);
            throw error;
        }
    }

    async deleteFile(bucket: string, key: string): Promise<void> {
        try {
            await this.client.removeObject(bucket, key);
        } catch (error) {
            console.error('Minio delete error', error);
            throw error;
        }
    }

    async getFile(bucket: string, key: string): Promise<Buffer> {
        try {
            const stream = await this.client.getObject(bucket, key);
            const chunks: Buffer[] = [];
            return await new Promise<Buffer>((resolve, reject) => {
                stream.on('data', (chunk) => chunks.push(chunk));
                stream.on('end', () => resolve(Buffer.concat(chunks)));
                stream.on('error', (err) => reject(err));
            });
        } catch (error) {
            console.error('Minio getFile error', error);
            throw error;
        }
    }
}
