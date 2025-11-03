import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection } from 'mongoose';
import { LeadSchema } from '../../schemas/lead.schema';
import { MongoLeadRepository } from '../lead.repository';

jest.setTimeout(60000);

describe('MongoLeadRepository', () => {
  let repository: MongoLeadRepository;
  let mongod: MongoMemoryServer;
  let mongoConnection: Connection;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    const module: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(uri),
        MongooseModule.forFeature([{ name: 'Lead', schema: LeadSchema }]),
      ],
      providers: [MongoLeadRepository],
    }).compile();

    repository = module.get<MongoLeadRepository>(MongoLeadRepository);
    mongoConnection = module.get<Connection>(getConnectionToken());
  });

  afterAll(async () => {
    await mongoConnection.dropDatabase();
    await mongoConnection.close();
    await mongod.stop();
  });

  afterEach(async () => {
    const model = mongoConnection.model('Lead');
    await model.deleteMany({});
  });

  const base = () => ({
    uuid: 'u-1',
    name: 'Lead 1',
    project_id: '64a2b2c2a2b2c2a2b2c2b2c2',
    user_id: '64a2b2c2a2b2c2a2b2c2b2c3',
  });

  it('should create and retrieve a lead', async () => {
    const created = await repository.create(base());
    const found = await repository.findById(String(created._id));
    expect(found).toBeTruthy();
    expect(found!.name).toBe('Lead 1');
  });

  it('should update a lead', async () => {
    const created = await repository.create(base());
    const updated = await repository.update(String(created._id), { name: 'Updated' });
    expect(updated?.name).toBe('Updated');
  });

  it('should delete a lead', async () => {
    const created = await repository.create(base());
    const deleted = await repository.delete(String(created._id));
    expect(deleted?._id).toEqual(created._id);
    const after = await repository.findById(String(created._id));
    expect(after).toBeNull();
  });

  it('findById returns null when not found', async () => {
    const found = await repository.findById('64a2b2c2a2b2c2a2b2c2b2c9');
    expect(found).toBeNull();
  });

  it('update returns null for non-existing id', async () => {
    const updated = await repository.update('64a2b2c2a2b2c2a2b2c2b2c9', { name: 'x' });
    expect(updated).toBeNull();
  });

  it('delete returns null for non-existing id', async () => {
    const deleted = await repository.delete('64a2b2c2a2b2c2a2b2c2b2c9');
    expect(deleted).toBeNull();
  });

  it('cursor pagination returns nextCursor when page is full and then null', async () => {
    const a = await repository.create({ ...base(), uuid: 'a', name: 'A' });
    const b = await repository.create({ ...base(), uuid: 'b', name: 'B' });
    const c = await repository.create({ ...base(), uuid: 'c', name: 'C' });

    const page1 = await repository.findCursor({ limit: 2 });
    expect(page1.data.length).toBe(2);
    expect(page1.nextCursor).toBeTruthy();

    const page2 = await repository.findCursor({ limit: 2, after: page1.nextCursor! });
    expect(page2.data.length).toBe(1);
    expect(page2.nextCursor).toBeNull();
  });

  it('cursor after beyond last returns empty page', async () => {
    const created = await repository.create(base());
    const empty = await repository.findCursor({ limit: 10, after: String(created._id) });
    expect(empty.data.length).toBe(0);
    expect(empty.nextCursor).toBeNull();
  });
});
