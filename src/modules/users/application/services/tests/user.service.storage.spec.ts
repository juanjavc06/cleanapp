import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';
import { UserService } from '../user.service';
import { MongoUserRepository } from 'src/modules/users/infrastructure/database/repositories/user.repository';
import { UserRepository } from 'src/modules/users/domain/repositories/user.repository';
import { StorageModule } from 'src/modules/storage/storage.module';
import { StorageLocations } from 'src/modules/storage/storage-locations';
import { UserSchema } from 'src/modules/users/infrastructure/database/schemas/user.schema';
import { FileRepository } from 'src/modules/storage/infrastructure/database/repositories/file.repository';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose, { Connection } from 'mongoose';
import * as fs from 'fs';

function createMockFile(path: string): Express.Multer.File {
    const filePath = process.cwd()+ "/src" + path;
    console.log("path'", filePath);
    const buffer = fs.readFileSync(filePath);
    return {
        fieldname: 'file',
        originalname: path.split('/').pop() || 'file',
        encoding: '7bit',
        mimetype: 'image/jpg',
        size: buffer.length,
        buffer,
        destination: '',
        filename: '',
        path,
        stream: undefined as any,
    } as Express.Multer.File;
}


describe('UserService storage avatar', () => {
    let service: UserService;
    let fileRepo: FileRepository;
    let mongoConnection: Connection;
    let mongod: MongoMemoryServer;

    beforeAll(async () => {
        mongod = await MongoMemoryServer.create();
        const uri = mongod.getUri();
        process.env.STORAGE_BUCKET = 'app';

        const module: TestingModule = await Test.createTestingModule({
            imports: [
                MongooseModule.forRoot(uri),
                MongooseModule.forFeature([{ name: 'User', schema: UserSchema }]),
                StorageModule,
            ],
            providers: [
                UserService,
                { provide: UserRepository, useClass: MongoUserRepository },
                { provide: 'AVATAR_STORAGE_LOCATION', useValue: StorageLocations.User.Avatar },
            ],
        }).compile();

        service = module.get<UserService>(UserService);
        fileRepo = module.get<FileRepository>(FileRepository);
        mongoConnection = module.get<Connection>(getConnectionToken());
    });

    afterAll(async () => {
        await mongoConnection.dropDatabase();
        await mongoConnection.close();
        await mongod.stop();
    });

    afterEach(async () => {
        const userModel = mongoConnection.model('User');
        await userModel.deleteMany({});
        const fileModel = mongoConnection.model('File');
        await fileModel.deleteMany({});
    });

    it('should save avatar file', async () => {
        const user = await service.createUser({
            name: 'User',
            familyName: 'Test',
            email: 'user@test.com',
            password: 'pass',
            color: 'blue',
            rol_id: new mongoose.Types.ObjectId().toString(),
        });

        const file = createMockFile('/public/file.jpg');
        const updated = await service.setAvatar(String(user._id), file);

        expect(updated).toBeDefined();
        expect(updated?.avatar).toBeDefined();
        expect(updated?.avatar?.bucket).toBe(StorageLocations.User.Avatar);

        const stored = await fileRepo.findById(String((updated as any).avatar._id));
        expect(stored).toBeDefined();
        expect(stored?.originalName).toBe('file.jpg');
    });
});