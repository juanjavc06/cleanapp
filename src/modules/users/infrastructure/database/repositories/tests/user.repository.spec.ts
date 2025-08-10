import { Connection } from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { Test, TestingModule } from "@nestjs/testing";
import { MongooseModule } from "@nestjs/mongoose";
import { UserSchema } from "src/modules/users/infrastructure/database/schemas/user.schema";
import { getConnectionToken } from "@nestjs/mongoose";



import { MongoUserRepository } from "../user.repository";
import { User } from "../../../../domain/entities/user.entity";
import { UserRepository } from "src/modules/users/domain/repositories/user.repository";
import { File } from "src/modules/storage/domain/entities/file.entity";
import { hashPassword } from "src/shared/utils/password-hash";


describe('UserRepository', () => {
  
    let repository: UserRepository;
    let mongod: MongoMemoryServer;
    let mongoConnection: Connection;

    beforeAll(async () => {
        mongod = await MongoMemoryServer.create();
        const uri = mongod.getUri();

        const module: TestingModule = await Test.createTestingModule({
            imports: [
                MongooseModule.forRoot(uri),
                MongooseModule.forFeature([{ name: 'User', schema: UserSchema }])
            ],
            providers: [
                {
                    provide: UserRepository,
                    useClass: MongoUserRepository,
                }
            ],
        }).compile();

        repository = module.get<UserRepository>(UserRepository);
        mongoConnection = module.get<Connection>(getConnectionToken()); // <- este es el correcto
    });
    
    afterAll(async () => {
        await mongoConnection.dropDatabase();
        await mongoConnection.close();
        await mongod.stop();
    });

    afterEach(async () => {
        const model = mongoConnection.model<User>('User');
        await model.deleteMany({});
    }); 


    //Debe crear un usuario
    it('Debe crear un usuario', async () => {
        const avatar = File.create({
            bucket: 'b',
            key: 'k',
            originalName: 'a.png',
            extension: 'png',
            size: 1,
            url: '/a.png',
        });
        const hashed = await hashPassword('admin');
        const user = await repository.create(User.create({
            name: 'Admin',
            familyName: 'Admin',
            email: 'admin@admin.com',
            password: hashed,
            avatar,
            color: 'admin',
            rol_id: '6840752eb89ff36c4853013e',
        }));

        expect(user).toBeDefined();
        expect(user._id).toBeDefined();
        expect(user.name).toBe('Admin');
        expect(user.familyName).toBe('Admin');
        expect(user.email).toBe('admin@admin.com');
        expect(user.password).toBe(hashed);
        expect((user.avatar as any).bucket).toBe('b');
    })

    it('Debe encontrar todos los usuarios', async () => {
        await repository.create(User.create({ name: 'A', familyName: 'A', email: 'a@a.com', password: 'a', rol_id: '1' }));
        await repository.create(User.create({ name: 'B', familyName: 'B', email: 'b@b.com', password: 'b', rol_id: '1' }));

        const result = await repository.findAll();
        expect(result.length).toBe(2);
    });

    it('Debe encontrar un usuario por ID', async () => {
        const created = await repository.create(User.create({ name: 'C', familyName: 'C', email: 'c@c.com', password: 'c', rol_id: '1' }));
        const found = await repository.findById(created._id!);
        expect(found?.email).toBe('c@c.com');
    });

    it('Debe actualizar un usuario', async () => {
        const created = await repository.create(User.create({ name: 'D', familyName: 'D', email: 'd@d.com', password: 'd', rol_id: '1' }));
        const updated = await repository.update(created._id!, { name: 'DD' });
        expect(updated?.name).toBe('DD');
    });

    it('Debe eliminar un usuario', async () => {
        const created = await repository.create(User.create({ name: 'E', familyName: 'E', email: 'e@e.com', password: 'e', rol_id: '1' }));
        const deleted = await repository.delete(created._id!);
        const found = await repository.findById(created._id!);
        expect(deleted).toBeDefined();
        expect(found).toBeNull();
    });

    it('Debe paginar los usuarios correctamente', async () => {
        for (let i = 0; i < 30; i++) {
            await repository.create(User.create({
                name: `User ${i}`,
                familyName: `User ${i}`,
                email: `${i}@test.com`,
                password: 'x',
                rol_id: '1',
            }));
        }

        const paginate = await repository.findPaginated({
            page: 1,
            limit: 20,
        });

        expect(paginate.data.length).toBe(20);
        expect(paginate.meta.total).toBe(30);
        expect(paginate.meta.pages).toBe(2);
    });

    //Debe lanzar un error porque un usuario ya existe.

})  