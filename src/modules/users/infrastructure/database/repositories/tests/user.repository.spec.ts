import { Connection } from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { Test, TestingModule } from "@nestjs/testing";
import { MongooseModule } from "@nestjs/mongoose";
import { UserSchema } from "src/modules/users/infrastructure/database/schemas/user.schema";
import { getConnectionToken } from "@nestjs/mongoose";



import { MongoUserRepository } from "../user.repository";
// domain/entity/user.entity
import { User } from "../../../../domain/entities/user.entity";
import { UserRepository } from "src/modules/users/domain/repositories/user.repository";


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
        const user = await repository.create(User.create({
            name: 'Admin',
            familyName: 'Admin',
            email: 'admin@admin.com',
            password: 'admin',
            avatar: 'admin',
            color: 'admin',
            rolId: '6840752eb89ff36c4853013e',
        }));

        expect(user).toBeDefined();
        expect(user._id).toBeDefined();
        expect(user.name).toBe('Admin');
        expect(user.familyName).toBe('Admin');
        expect(user.email).toBe('admin@admin.com');
        expect(user.password).toBe('admin');
        expect(user.avatar).toBe('admin');
    })

    //Debe lanzar un error porque un usuario ya existe.

})  