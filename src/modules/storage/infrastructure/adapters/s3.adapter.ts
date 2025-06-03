import { S3 } from 'aws-sdk';
import { StorageAdapter } from '../../application/interfaces/storage.interface';
import { UploadFileDto } from '../../application/dto/upload-file.dto';
import { GetFileDto } from '../../application/dto/get-file.dto';

export class S3Adapter implements StorageAdapter {
  private s3 = new S3({
    region: process.env.AWS_REGION,
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  });

  async uploadFile({ bucket, key, fileBuffer, contentType }: UploadFileDto): Promise<string> {
    await this.s3.putObject({ Bucket: bucket, Key: key, Body: fileBuffer, ContentType: contentType }).promise();
    return `https://${bucket}.s3.amazonaws.com/${key}`;
  }

  async getFileUrl({ bucket, key }: GetFileDto): Promise<string> {
    return this.s3.getSignedUrl('getObject', { Bucket: bucket, Key: key, Expires: 300 });
  }

  async deleteFile({ bucket, key }: GetFileDto): Promise<void> {
    await this.s3.deleteObject({ Bucket: bucket, Key: key }).promise();
  }
}
