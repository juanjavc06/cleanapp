import { UploadFileDto } from '../dto/upload-file.dto';
import { GetFileDto } from '../dto/get-file.dto';

export abstract class StorageAdapter {
  abstract uploadFile(dto: UploadFileDto): Promise<string>;
  abstract getFileUrl(dto: GetFileDto): Promise<string>;
  abstract deleteFile(dto: GetFileDto): Promise<void>;
}
