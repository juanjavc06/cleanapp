import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection } from 'mongoose';
import { MongoPasswordForgotRepository } from '../password-forgot.repository';
import { PasswordForgotRepository } from '../../../../domain/repositories/password-forgot.repository';
import { PasswordForgotSchema } from '../../schemas/password-forgot.schema';
import { PasswordForgot } from '../../../../domain/entities/password-forgot.entity';

describe('MongoPasswordForgotRepository', () => {
  let repository: PasswordForgotRepository;
  let mongod: MongoMemoryServer;
  let mongoConnection: Connection;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    const module: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(uri),
        MongooseModule.forFeature([{ name: 'PasswordForgot', schema: PasswordForgotSchema }]),
      ],
      providers: [{ provide: PasswordForgotRepository, useClass: MongoPasswordForgotRepository }],
    }).compile();

    repository = module.get<PasswordForgotRepository>(PasswordForgotRepository);
    mongoConnection = module.get<Connection>(getConnectionToken());
  });

  afterAll(async () => {
    await mongoConnection.dropDatabase();
    await mongoConnection.close();
    await mongod.stop();
  });

  afterEach(async () => {
    const model = mongoConnection.model<PasswordForgot>('PasswordForgot');
    await model.deleteMany({});
  });

  it('should create a password forgot record', async () => {
    const rec = await repository.create(new PasswordForgot(undefined, '1', 'h', 'c', new Date(), true));
    expect(rec._id).toBeDefined();
    expect(rec.hash).toBe('h');
  });

  it('should find valid by hash and invalidate', async () => {
    const rec = await repository.create(new PasswordForgot(undefined, '1', 'hash', 'c', new Date(Date.now() + 1000), true));
    const found = await repository.findValidByHash('hash');
    expect(found?._id).toBeDefined();
    await repository.invalidate(String(rec._id));
    const after = await repository.findValidByHash('hash');
    expect(after).toBeNull();
  });
});
