import { Inject, Injectable } from '@nestjs/common';
import { STORAGE_ADAPTER } from '../../storage.constants';
import { StorageAdapter } from '../interfaces/storage.interface';
import { GetFileDto } from '../dto/get-file.dto';

@Injectable()
export class GetFileUrlUseCase {
  constructor(@Inject(STORAGE_ADAPTER) private readonly storage: StorageAdapter) {}

  execute(dto: GetFileDto): Promise<string> {
    return this.storage.getFileUrl(dto);
  }
}
