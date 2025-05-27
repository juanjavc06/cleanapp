
// MinioAdapter.ts
import { Client as MinioClient } from 'minio';
import { FileStorageAdapter } from './FileStorageAdapter';
import { StorageLocation } from './StorageLocation';
import { generateUUIDName } from './utils/FileUtils';

export class MinioAdapter implements FileStorageAdapter {
  private client: MinioClient;
  private bucket: string;

  constructor(options: {
    endPoint: string;
    port: number;
    useSSL: boolean;
    accessKey: string;
    secretKey: string;
    bucket: string;
  }) {
    this.bucket = options.bucket;
    this.client = new MinioClient({
      endPoint: options.endPoint,
      port: options.port,
      useSSL: options.useSSL,
      accessKey: options.accessKey,
      secretKey: options.secretKey,
    });
  }

  async uploadFile(
    fileBuffer: Buffer,
    originalName: string,
    contentType: string,
    location: StorageLocation
  ): Promise<string> {
    const finalKey = `${location}${originalName}`;

    await this.client.putObject(this.bucket, finalKey, fileBuffer, {
      'Content-Type': contentType,
    });

    return `http://${this.client.host}:${this.client.port}/${this.bucket}/${finalKey}`;
  }

  async deleteFile(originalName: string, location: StorageLocation): Promise<void> {
    const key = `${location}${originalName}`;
    await this.client.removeObject(this.bucket, key);
  }
}
