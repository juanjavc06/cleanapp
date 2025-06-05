import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection } from 'mongoose';
import { SessionRepository } from '../../../../domain/repositories/session.repository';
import { MongoSessionRepository } from '../session.repository';
import { SessionSchema } from '../../schemas/session.schema';
import { Session } from '../../../../domain/entities/session.entity';

describe('MongoSessionRepository', () => {
  let repository: SessionRepository;
  let mongod: MongoMemoryServer;
  let mongoConnection: Connection;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    const module: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(uri),
        MongooseModule.forFeature([{ name: 'Session', schema: SessionSchema }]),
      ],
      providers: [{ provide: SessionRepository, useClass: MongoSessionRepository }],
    }).compile();

    repository = module.get<SessionRepository>(SessionRepository);
    mongoConnection = module.get<Connection>(getConnectionToken());
  });

  afterAll(async () => {
    await mongoConnection.dropDatabase();
    await mongoConnection.close();
    await mongod.stop();
  });

  afterEach(async () => {
    const model = mongoConnection.model<Session>('Session');
    await model.deleteMany({});
  });

  it('should create a session', async () => {
    const expires = new Date(Date.now() + 1000);
    const session = await repository.create(new Session(undefined, '1', expires, false, true, 'ip'));
    expect(session._id).toBeDefined();
    expect(session.userId).toBe('1');
  });

  it('should find by id', async () => {
    const expires = new Date(Date.now() + 1000);
    const created = await repository.create(new Session(undefined, '2', expires, false, true, 'ip'));
    const found = await repository.findById(String(created._id));
    expect(found?.userId).toBe('2');
  });

  it('should invalidate session', async () => {
    const expires = new Date(Date.now() + 1000);
    const created = await repository.create(new Session(undefined, '3', expires, false, true, 'ip'));
    await repository.invalidate(String(created._id));
    const found = await repository.findById(String(created._id));
    expect(found?.status).toBe(false);
  });
});
