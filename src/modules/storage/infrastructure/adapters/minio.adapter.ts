import { Client } from 'minio';
import { StorageAdapter } from '../../application/interfaces/storage.interface';
import { UploadFileDto } from '../../application/dto/upload-file.dto';
import { GetFileDto } from '../../application/dto/get-file.dto';

export class MinioAdapter implements StorageAdapter {

  private client = new Client({
    endPoint: process.env.MINIO_ENDPOINT!,
    port: parseInt(process.env.MINIO_PORT!, 10),
    useSSL: false,
    accessKey: process.env.MINIO_ACCESS_KEY!,
    secretKey: process.env.MINIO_SECRET_KEY!,
  });

  async uploadFile({ bucket, key, fileBuffer, contentType }: UploadFileDto): Promise<string> {
    await this.client.putObject(bucket, key, fileBuffer);
    return `${process.env.MINIO_PUBLIC_URL}/${bucket}/${key}`;
  }

  async getFileUrl({ bucket, key }: GetFileDto): Promise<string> {
    return this.client.presignedGetObject(bucket, key, 300);
  }

  async deleteFile({ bucket, key }: GetFileDto): Promise<void> {
    await this.client.removeObject(bucket, key);
  }
}
