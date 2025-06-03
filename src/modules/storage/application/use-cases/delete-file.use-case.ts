import { Inject, Injectable } from '@nestjs/common';
import { STORAGE_ADAPTER } from '../../storage.constants';
import { StorageAdapter } from '../interfaces/storage.interface';
import { GetFileDto } from '../dto/get-file.dto';

@Injectable()
export class DeleteFileUseCase {
  constructor(@Inject(STORAGE_ADAPTER) private readonly storage: StorageAdapter) {}

  execute(dto: GetFileDto): Promise<void> {
    return this.storage.deleteFile(dto);
  }
}
