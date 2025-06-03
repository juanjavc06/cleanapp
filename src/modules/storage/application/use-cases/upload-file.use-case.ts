import { Inject, Injectable } from '@nestjs/common';
import { STORAGE_ADAPTER } from '../../storage.constants';
import { UploadFileDto } from '../dto/upload-file.dto';
import { StorageAdapter } from '../interfaces/storage.interface';

// interfaces/storage.adapter

@Injectable()
export class UploadFileUseCase {
  constructor(@Inject(STORAGE_ADAPTER) private readonly storage: StorageAdapter) {}

  execute(dto: UploadFileDto): Promise<string> {
    return this.storage.uploadFile(dto);
  }
}
