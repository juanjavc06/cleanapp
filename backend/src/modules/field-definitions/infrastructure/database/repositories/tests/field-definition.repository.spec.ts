import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection, Types } from 'mongoose';
import { FieldDefinitionSchema } from '../../schemas/field-definition.schema';
import { MongoFieldDefinitionRepository } from '../field-definition.repository';

// Allow time for MongoDB binary download/startup
jest.setTimeout(60000);

describe('MongoFieldDefinitionRepository', () => {
  let repository: MongoFieldDefinitionRepository;
  let mongod: MongoMemoryServer;
  let mongoConnection: Connection;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    const module: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(uri),
        MongooseModule.forFeature([{ name: 'FieldDefinition', schema: FieldDefinitionSchema }]),
      ],
      providers: [MongoFieldDefinitionRepository],
    }).compile();

    repository = module.get<MongoFieldDefinitionRepository>(MongoFieldDefinitionRepository);
    mongoConnection = module.get<Connection>(getConnectionToken());
  });

  afterAll(async () => {
    await mongoConnection.dropDatabase();
    await mongoConnection.close();
    await mongod.stop();
  });

  afterEach(async () => {
    const model = mongoConnection.model('FieldDefinition');
    await model.deleteMany({});
  });

  it('should create and retrieve a field definition', async () => {
    const created = await repository.create({
      project_id: new Types.ObjectId().toString(),
      key: 'status',
      name: 'Status',
    });

    const found = await repository.findById(String(created._id));
    expect(found).toBeTruthy();
    expect(found!.key).toBe('status');
  });

  it('should update a field definition', async () => {
    const doc = await repository.create({
      project_id: new Types.ObjectId().toString(),
      key: 'priority',
      name: 'Priority',
    });

    const updated = await repository.update(String(doc._id), { name: 'Priority Level' });
    expect(updated?.name).toBe('Priority Level');
  });

  it('should delete a field definition', async () => {
    const doc = await repository.create({
      project_id: new Types.ObjectId().toString(),
      key: 'assignee',
    });

    await repository.delete(String(doc._id));
    const after = await repository.findById(String(doc._id));
    expect(after).toBeNull();
  });

  it('should paginate and filter by project_id', async () => {
    const p1 = new Types.ObjectId().toString();
    const p2 = new Types.ObjectId().toString();

    await repository.create({ project_id: p1, key: 'alpha', name: 'Alpha' });
    await repository.create({ project_id: p1, key: 'beta', name: 'Beta' });
    await repository.create({ project_id: p2, key: 'gamma', name: 'Gamma' });

    const result = await (repository as any).findPaginated({
      page: 1,
      limit: 2,
      sorts: [{ name: 1 }],
      filters: { project_id: p1 },
    });

    expect(result.meta.total).toBe(2);
    expect(result.data.map((d: any) => d.key)).toEqual(['alpha', 'beta']);
  });
});
