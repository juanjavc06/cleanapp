import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { FileRepository } from '../../infrastructure/database/repositories/file.repository';
import { FileStorageInterface } from '../interfaces/file-storage.interface';
import { File } from '../../domain/entities/file.entity';
import { CreateFileDto } from 'src/shared/application/dtos/create-file.dto';
import { UpdateFileDto } from 'src/shared/application/dtos/update-file.dto';

@Injectable()
export class FileService {
    constructor(
        private readonly repository: FileRepository,
        @Inject('FileStorageInterface') private readonly storage: FileStorageInterface,
    ) {}

    async uploadFile(dto: CreateFileDto): Promise<File> {
        const meta = await this.storage.uploadFile(dto.file, dto.bucket);
        const file = File.create({
            bucket: meta.bucket,
            key: meta.key,
            originalName: meta.originalName,
            extension: meta.extension,
            size: meta.size,
            url: meta.url,
        });
        return this.repository.create(file);
    }

    async updateFile(dto: UpdateFileDto): Promise<File | null> {
        const existing = await this.repository.findById(dto.id);
        if (!existing) throw new NotFoundException(`File ${dto.id} not found`);
        const meta = await this.storage.uploadFile(dto.file, dto.bucket, existing.key);
        existing.url = meta.url;
        existing.extension = meta.extension;
        existing.size = meta.size;
        existing.addHistory('update');
        return this.repository.update(dto.id, existing);
    }

    async deleteFile(id: string): Promise<File | null> {
        const existing = await this.repository.findById(id);
        if (!existing) throw new NotFoundException(`File ${id} not found`);
        await this.storage.deleteFile(existing.bucket, existing.key);
        existing.addHistory('delete');
        await this.repository.update(id, { history: existing.history });
        return this.repository.delete(id);
    }

    async getFile(id: string): Promise<File | null> {
        return this.repository.findById(id);
    }

    async downloadFile(id: string): Promise<Buffer> {
        const existing = await this.repository.findById(id);
        if (!existing) throw new NotFoundException(`File ${id} not found`);
        return this.storage.getFile(existing.bucket, existing.key);
    }
}
