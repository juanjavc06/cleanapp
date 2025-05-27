// S3Adapter.ts
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { StorageInterface, StorageLocation } from "../storage.interface";
import { StorageLocation } from '../StorageLocation';
import { generateUUIDName } from '../utils/FileUtils';

export class S3Adapter implements StorageInterface {
  private s3: S3Client;
  private bucket: string;

  constructor(options: { region: string; bucket: string; credentials: any }) {
    this.bucket = options.bucket;
    this.s3 = new S3Client({
      region: options.region,
      credentials: options.credentials,
    });
  }


  upload(fileBuffer: Buffer, originalName: string, contentType: string, location: StorageLocation): Promise<void> {
    throw new Error('Method not implemented.');
  }

  

  // upload(fileBuffer: Buffer, path: string, mimetype: string): Promise<void> {
  //   const finalKey = `${location}${originalName}`; // siempre usa nombre original como llave

  //   await this.s3.send(new PutObjectCommand({
  //     Bucket: this.bucket,
  //     Key: finalKey,
  //     Body: fileBuffer,
  //     ContentType: contentType,
  //   }));

  //   return `https://${this.bucket}.s3.amazonaws.com/${finalKey}`;
  //   // throw new Error('Method not implemented.');
  // }
  delete(path: string): Promise<void> {
    throw new Error('Method not implemented.');
  }
  getPublicUrl(path: string): void {
    throw new Error('Method not implemented.');
  }
  // async uploadFile(

  // ): Promise<string> {

  // }

  // async deleteFile(originalName: string, location: StorageLocation): Promise<void> {
  //   const key = `${location}${originalName}`;
  //   await this.s3.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
  // }

  // const { key } = generateUUIDName(originalName);
  // const finalKey = `${location}${originalName}`; // siempre usa nombre original como llave

  // await this.s3.send(new PutObjectCommand({
  //   Bucket: this.bucket,
  //   Key: finalKey,
  //   Body: fileBuffer,
  //   ContentType: contentType,
  // }));

  // return `https://${this.bucket}.s3.amazonaws.com/${finalKey}`;
}
