import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection } from 'mongoose';
import { LeadSchema } from '../../../infrastructure/database/schemas/lead.schema';
import { LeadService } from '../lead.service';
import { LeadRepository } from '../../../domain/repositories/lead.repository';
import { MongoLeadRepository } from '../../../infrastructure/database/repositories/lead.repository';
import { ProjectSchema } from '../../../../projects/infrastructure/database/schemas/project.schema';
import { UserSchema } from '../../../../users/infrastructure/database/schemas/user.schema';
import { NotFoundException } from '@nestjs/common';

jest.setTimeout(60000);

describe('LeadService', () => {
  let service: LeadService;
  let mongod: MongoMemoryServer;
  let mongoConnection: Connection;
  let projectId: string;
  let userId: string;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    const module: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(uri),
        MongooseModule.forFeature([
          { name: 'Lead', schema: LeadSchema },
          { name: 'Project', schema: ProjectSchema },
          { name: 'User', schema: UserSchema },
        ]),
      ],
      providers: [
        LeadService,
        { provide: LeadRepository, useClass: MongoLeadRepository },
      ],
    }).compile();

    service = module.get<LeadService>(LeadService);
    mongoConnection = module.get<Connection>(getConnectionToken());
  });

  afterAll(async () => {
    await mongoConnection.dropDatabase();
    await mongoConnection.close();
    await mongod.stop();
  });

  afterEach(async () => {
    await mongoConnection.model('Lead').deleteMany({});
    await mongoConnection.model('Project').deleteMany({});
    await mongoConnection.model('User').deleteMany({});
  });

  beforeEach(async () => {
    const ProjectModel = mongoConnection.model('Project');
    const UserModel = mongoConnection.model('User');
    const p = await ProjectModel.create({ name: 'P' });
    const u = await UserModel.create({ name: 'U', email: 'u@test.com', password: 'x', rol_id: '000000000000000000000000' });
    projectId = String(p._id);
    userId = String(u._id);
  });

  const base = () => ({
    uuid: 'uuid-1',
    name: 'Lead 1',
    description: 'desc',
    project_id: projectId,
    user_id: userId,
  });

  it('creates and reads a lead', async () => {
    const created = await service.create(base());
    const found = await service.findById(String(created._id));
    expect(found).toBeTruthy();
    expect(found!.name).toBe('Lead 1');
  });

  it('throws when creating with non-existent project', async () => {
    await expect(service.create({ ...base(), project_id: '000000000000000000000000' }))
      .rejects.toThrow(NotFoundException);
  });

  it('throws when creating with non-existent user', async () => {
    await expect(service.create({ ...base(), user_id: '000000000000000000000000' }))
      .rejects.toThrow(NotFoundException);
  });

  it('throws when updating to non-existent project', async () => {
    const created = await service.create(base());
    await expect(service.update(String(created._id), { project_id: '000000000000000000000000' }))
      .rejects.toThrow(NotFoundException);
  });

  it('throws when updating to non-existent user', async () => {
    const created = await service.create(base());
    await expect(service.update(String(created._id), { user_id: '000000000000000000000000' }))
      .rejects.toThrow(NotFoundException);
  });

  it('delete returns null for non-existing id', async () => {
    const deleted = await service.delete('000000000000000000000000');
    expect(deleted).toBeNull();
  });

  it('cursor pagination works without totals', async () => {
    await service.create({ ...base(), uuid: 'a', name: 'A' });
    await service.create({ ...base(), uuid: 'b', name: 'B' });
    await service.create({ ...base(), uuid: 'c', name: 'C' });

    const page1 = await service.findCursor({ limit: 2 });
    expect(page1.data.length).toBe(2);
    expect(page1.nextCursor === null || typeof page1.nextCursor === 'string').toBeTruthy();
  });
});
