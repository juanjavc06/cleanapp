import { Connection } from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { Test, TestingModule } from "@nestjs/testing";
import { MongooseModule } from "@nestjs/mongoose";
import { UserSchema } from "src/modules/users/infrastructure/database/schemas/user.schema";
import { getConnectionToken } from "@nestjs/mongoose";



import { UserRepository } from "../user.repository";
// domain/entity/user.entity
import { User } from "../../../../domain/entity/user.entity";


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
            providers: [UserRepository],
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
            firstname: 'Admin',
            lastname: 'Admin',
            email: 'admin@admin.com',
            password: 'admin',
            avatar: 'admin',
            color: 'admin',
            role_id: '1',
        }));

        expect(user).toBeDefined();
    })
})  