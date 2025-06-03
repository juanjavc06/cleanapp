import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';
import { FileSchema, FileSchemaDef } from '../../schemas/file.schema';
import { FileRepository } from '../file.repository';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose, { Connection } from 'mongoose';
import { File } from '../../../../domain/entities/file.entity';

describe('FileRepository', () => {

    let repository: FileRepository;
    let mongod: MongoMemoryServer;
    let mongoConnection: Connection;

    beforeAll(async () => {
        mongod = await MongoMemoryServer.create()
        const uri = mongod.getUri()


        const module: TestingModule = await Test.createTestingModule({
            imports: [
                MongooseModule.forRoot(uri),
                MongooseModule.forFeature([{ name: 'File', schema: FileSchemaDef }])
            ],
            providers: [FileRepository]
        }).compile()

        repository = module.get<FileRepository>(FileRepository)
        mongoConnection = module.get<Connection>(getConnectionToken())
    });

    afterAll(async () => {
        await mongoConnection.dropDatabase()
        await mongoConnection.close()
        await mongod.stop()
    })

    afterEach(async () => {
        const model = mongoConnection.model<File>('File')
        await model.deleteMany({})
    })

    it('should create a file', async () => {
        const file = await repository.create(File.create({
            bucket: 'test',
            key: '1',
            originalName: 'test.txt',
            extension: 'txt',
            size: 10,
            url: 'url',
        }));

        expect(file).toBeDefined();
        expect(file.bucket).toBe('test');
    });

    it('should find by id', async () => {
        const file = await repository.create(File.create({
            bucket: 'test',
            key: '2',
            originalName: 'a.txt',
            extension: 'txt',
            size: 10,
            url: 'url',
        }));
        const found = await repository.findById(file._id!.toString());
        expect(found?.key).toBe('2');
    });

    it('should update a file', async () => {
        const file = await repository.create(File.create({
            bucket: 'test',
            key: '3',
            originalName: 'a.txt',
            extension: 'txt',
            size: 10,
            url: 'url',
        }));

    const updated = await repository.update(file._id!.toString(), { key: '4' });
        expect(updated?.key).toBe('4');
    });

    it('should delete a file', async () => {
        const file = await repository.create(File.create({
            bucket: 'test',
            key: '5',
            originalName: 'a.txt',
            extension: 'txt',
            size: 10,
            url: 'url',
        }));

        const deleted = await repository.delete(file._id!.toString());
        const found = await repository.findById(file._id!.toString());
        expect(deleted).toBeDefined();
        expect(found).toBeNull();
    });
});
