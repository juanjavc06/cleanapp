import { Client } from 'minio';
import { FileStorageInterface } from '../../application/interfaces/file-storage.interface';
import { FileMetaVO } from 'src/shared/value-object/file-meta.vo';
import { randomUUID } from 'crypto';
import { File } from '../../domain/entities/file.entity';

export class MinioStorageAdapter implements FileStorageInterface {
    private client: Client;
    private readonly bucketName: string;

    constructor() {
        this.client = new Client({
            endPoint: process.env.MINIO_ENDPOINT || 'localhost',
            port: Number(process.env.MINIO_PORT) || 9000,
            useSSL: false,
            accessKey: process.env.MINIO_ACCESS_KEY || 'minio',
            secretKey: process.env.MINIO_SECRET_KEY || 'minio123',
        });
        this.bucketName = process.env.STORAGE_BUCKET || 'files';
    }

    private async ensureBucket() {
        const exists = await this.client.bucketExists(this.bucketName);
        if (!exists) await this.client.makeBucket(this.bucketName, '');
    }

    async uploadFile(
        file: Express.Multer.File,
        bucket: string,
        pathUrl: string,
        key?: string,
    ): Promise<FileMetaVO> {
        const storedKey = key ?? randomUUID();
        const finalKey = bucket ? `${bucket}/${storedKey}` : storedKey;
        try {
            await this.ensureBucket();
            await this.client.putObject(this.bucketName, finalKey, file.buffer);
            return {
                bucket,
                key: storedKey,
                originalName: file.originalname,
                extension: file.originalname.split('.').pop() || '',
                size: file.size,
                url: pathUrl,
            };
        } catch (error) {
            console.error('Minio upload error', error);
            throw error;
        }
    }

    async deleteFile(bucket: string, key: string): Promise<void> {
        const finalKey = bucket ? `${bucket}/${key}` : key;
        try {
            await this.client.removeObject(this.bucketName, finalKey);
        } catch (error) {
            console.error('Minio delete error', error);
            throw error;
        }
    }

    async getFile(bucket: string, key: string): Promise<Buffer> {
        const finalKey = bucket ? `${bucket}/${key}` : key;
        try {
            const stream = await this.client.getObject(this.bucketName, finalKey);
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
