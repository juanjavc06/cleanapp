import { Module } from '@nestjs/common';
import { STORAGE_ADAPTER } from './storage.constants';
import { UploadFileUseCase } from './application/use-cases/upload-file.use-case';
import { GetFileUrlUseCase } from './application/use-cases/get-file-url.use-case';
import { DeleteFileUseCase } from './application/use-cases/delete-file.use-case';
import { S3Adapter } from './infrastructure/adapters/s3.adapter';
import { MinioAdapter } from './infrastructure/adapters/minio.adapter';

@Module({
  providers: [
    UploadFileUseCase,
    GetFileUrlUseCase,
    DeleteFileUseCase,
    {
      provide: STORAGE_ADAPTER,
      useFactory: () => {
        if (process.env.STORAGE_DRIVER === 'minio') return new MinioAdapter();
        return new S3Adapter();
      },
    },
  ],
  exports: [UploadFileUseCase, GetFileUrlUseCase, DeleteFileUseCase],
})
export class StorageModule {}
