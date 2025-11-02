import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FileSchemaDef } from './infrastructure/database/schemas/file.schema';
import { FileRepository } from './infrastructure/database/repositories/file.repository';
import { FileService } from './application/services/file.service';
import { FileController } from './presentation/controllers/file.controller';
import { InMemoryStorageAdapter } from './infrastructure/storage/in-memory-storage.adapter';
import { MinioStorageAdapter } from './infrastructure/storage/minio-storage.adapter';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: 'File', schema: FileSchemaDef }]),
    ],
    controllers: [FileController],
    providers: [
        FileService,
        FileRepository,
        {
            provide: 'FileStorageInterface',
            useFactory: () => {
                const driver = process.env.STORAGE_DRIVER ?? 'memory';
                if (driver === 'minio') return new MinioStorageAdapter();
                return new InMemoryStorageAdapter();
            },
        },
    ],
    exports: [FileService],
})
export class StorageModule {}
