import { Injectable } from '@nestjs/common';

import { UploadFileUseCase } from '../../application/use-cases/upload-file.use-case';
import { GetFileUrlUseCase } from '../../application/use-cases/get-file-url.use-case';
import { DeleteFileUseCase } from '../../application/use-cases/delete-file.use-case';

@Injectable()
export class TestFileService {
  constructor(
    private readonly uploader: UploadFileUseCase,
    private readonly urlGetter: GetFileUrlUseCase,
    private readonly deleter: DeleteFileUseCase,
  ) {}

  async uploadFile(file: Express.Multer.File): Promise<string> {
    const key = `test/${Date.now()}-${file.originalname}`;
    const bucket = 'test-bucket';

    const url = await this.uploader.execute({
      key,
      bucket,
      fileBuffer: file.buffer,
      contentType: file.mimetype,
    });

    return url;
  }

  async getUrl(key: string): Promise<string> {
    return this.urlGetter.execute({
      key,
      bucket: 'test-bucket',
    });
  }

  async deleteFile(key: string): Promise<void> {
    return this.deleter.execute({
      key,
      bucket: 'test-bucket',
    });
  }
}
