import { FileMetaVO } from 'src/shared/value-object/file-meta.vo';

export interface FileStorageInterface {
    uploadFile(
        file: Express.Multer.File,
        bucket: string,
        pathUrl: string,
        key?: string,
    ): Promise<FileMetaVO>;
    deleteFile(bucket: string, key: string): Promise<void>;
    getFile(bucket: string, key: string): Promise<Buffer>;
}
