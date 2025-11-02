import { Test, TestingModule } from '@nestjs/testing';
import { FileService } from '../file.service';
import { FileRepository } from '../../../infrastructure/database/repositories/file.repository';
import { InMemoryStorageAdapter } from '../../../infrastructure/storage/in-memory-storage.adapter';
import { NotFoundException } from '@nestjs/common';

const mockRepo = {
    create: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
};

const mockStorage = {
    uploadFile: jest.fn(),
    deleteFile: jest.fn(),
    getFile: jest.fn(),
};

describe('FileService', () => {
    let service: FileService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                FileService,
                { provide: FileRepository, useValue: mockRepo },
                { provide: 'FileStorageInterface', useValue: mockStorage },
            ],
        }).compile();

        service = module.get<FileService>(FileService);
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should upload a file', async () => {
        mockStorage.uploadFile.mockResolvedValue({
            bucket: 'b',
            key: 'k',
            originalName: 'f.txt',
            extension: 'txt',
            size: 1,
            url: 'u',
        });
        mockRepo.create.mockResolvedValue({ key: 'k' });

        const result = await service.uploadFile({ file: {} as any, bucket: 'b', url: 'p', path: '' });
        expect(result).toEqual({ key: 'k' });
    });

    it('should throw if file not found when updating', async () => {
        mockRepo.findById.mockResolvedValue(null);
        await expect(service.updateFile({ id: '1', bucket: 'b', file: {} as any, url: 'path' })).rejects.toThrow(NotFoundException);
    });

    it('should delete a file', async () => {
        mockRepo.findById.mockResolvedValue({ _id: '1', bucket: 'b', key: 'k', addHistory: jest.fn() });
        mockRepo.delete.mockResolvedValue({});
        mockRepo.update.mockResolvedValue({});

        const result = await service.deleteFile('1');
        expect(result).toEqual({});
    });
});
