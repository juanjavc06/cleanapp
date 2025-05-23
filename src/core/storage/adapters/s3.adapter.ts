// core/storage/s3.adapter.js
import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { StorageInterface } from "./storage.interface.js";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const REGION = process.env.AWS_REGION;
const BUCKET = process.env.AWS_BUCKET;
const s3 = new S3Client({ region: REGION });

export class S3StorageAdapter extends StorageInterface {
  async upload(fileBuffer, path, mimetype) {
    const params = {
      Bucket: BUCKET,
      Key: path,
      Body: fileBuffer,
      ContentType: mimetype,
    };

    await s3.send(new PutObjectCommand(params));
    return this.getPublicUrl(path);
  }

  async delete(path) {
    await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: path }));
  }

  getPublicUrl(path) {
    return `https://${BUCKET}.s3.${REGION}.amazonaws.com/${path}`;
  }

  async getSignedUrl(path, expiresInSeconds = 3600) {
    return await getSignedUrl(s3, new GetObjectCommand({
      Bucket: BUCKET,
      Key: path
    }), { expiresIn: expiresInSeconds });
  }
}
