import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection } from 'mongoose';
import { MongoSessionAttemptRepository } from '../session-attempt.repository';
import { SessionAttemptRepository } from '../../../../domain/repositories/session-attempt.repository';
import { SessionAttemptSchema } from '../../schemas/session-attempt.schema';
import { SessionAttempt } from '../../../../domain/entities/session-attempt.entity';

describe('MongoSessionAttemptRepository', () => {
  let repository: SessionAttemptRepository;
  let mongod: MongoMemoryServer;
  let mongoConnection: Connection;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    const module: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(uri),
        MongooseModule.forFeature([{ name: 'SessionAttempt', schema: SessionAttemptSchema }]),
      ],
      providers: [{ provide: SessionAttemptRepository, useClass: MongoSessionAttemptRepository }],
    }).compile();

    repository = module.get<SessionAttemptRepository>(SessionAttemptRepository);
    mongoConnection = module.get<Connection>(getConnectionToken());
  });

  afterAll(async () => {
    await mongoConnection.dropDatabase();
    await mongoConnection.close();
    await mongod.stop();
  });

  afterEach(async () => {
    const model = mongoConnection.model<SessionAttempt>('SessionAttempt');
    await model.deleteMany({});
  });

  it('should create an attempt', async () => {
    const attempt = await repository.create(new SessionAttempt(undefined, '1', 'a@a.com', 'ip', false));
    expect(attempt._id).toBeDefined();
    expect(attempt.email).toBe('a@a.com');
  });

  it('should find recent failed attempts', async () => {
    const since = new Date(Date.now() - 86400000);
    await repository.create(new SessionAttempt(undefined, '1', 'a@a.com', 'ip', false, undefined, new Date()));
    await repository.create(new SessionAttempt(undefined, '1', 'a@a.com', 'ip', false, undefined, new Date(Date.now() - 90000000))); // old

    const results = await repository.findRecentFailed('1', 'ip', since);
    expect(results.length).toBe(1);
  });
});
