export class UploadFileDto {
    bucket: string;
    key: string;
    fileBuffer: Buffer;
    contentType: string;
  }
  