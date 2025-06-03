import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FileSchemaDef } from './infrastructure/database/schemas/file.schema';
import { FileRepository } from './infrastructure/database/repositories/file.repository';
import { FileService } from './application/services/file.service';
import { FileController } from './presentation/controllers/file.controller';
import { InMemoryStorageAdapter } from './infrastructure/storage/in-memory-storage.adapter';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: 'File', schema: FileSchemaDef }]),
    ],
    controllers: [FileController],
    providers: [FileService, FileRepository, { provide: 'FileStorageInterface', useClass: InMemoryStorageAdapter }],
    exports: [FileService],
})
export class StorageModule {}
