import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection, Types } from 'mongoose';
import { FieldDefinitionSchema } from '../../../infrastructure/database/schemas/field-definition.schema';
import { FieldDefinitionService } from '../field-definition.service';
import { FieldDefinitionRepository } from '../../../domain/repositories/field-definition.repository';
import { MongoFieldDefinitionRepository } from '../../../infrastructure/database/repositories/field-definition.repository';
import { ProjectSchema } from '../../../../projects/infrastructure/database/schemas/project.schema';
import { NotFoundException } from '@nestjs/common';

jest.setTimeout(60000);

describe('FieldDefinitionService', () => {
  let service: FieldDefinitionService;
  let mongod: MongoMemoryServer;
  let mongoConnection: Connection;
  let projectId: string;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    const module: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(uri),
        MongooseModule.forFeature([
          { name: 'FieldDefinition', schema: FieldDefinitionSchema },
          { name: 'Project', schema: ProjectSchema },
        ]),
      ],
      providers: [
        FieldDefinitionService,
        { provide: FieldDefinitionRepository, useClass: MongoFieldDefinitionRepository },
      ],
    }).compile();

    service = module.get<FieldDefinitionService>(FieldDefinitionService);
    mongoConnection = module.get<Connection>(getConnectionToken());
  });

  afterAll(async () => {
    await mongoConnection.dropDatabase();
    await mongoConnection.close();
    await mongod.stop();
  });

  afterEach(async () => {
    const defs = mongoConnection.model('FieldDefinition');
    const projects = mongoConnection.model('Project');
    await defs.deleteMany({});
    await projects.deleteMany({});
  });

  beforeEach(async () => {
    const ProjectModel = mongoConnection.model('Project');
    const project = await ProjectModel.create({ name: 'Project A' });
    projectId = String(project._id);
  });

  it('creates and reads a field-definition', async () => {
    const created = await service.create({ project_id: projectId, key: 'status', name: 'Status' });
    const found = await service.findById(String(created._id));
    expect(found).toBeTruthy();
    expect(found!.key).toBe('status');
  });

  it('updates a field-definition', async () => {
    const created = await service.create({ project_id: projectId, key: 'priority' });
    const updated = await service.update(String(created._id), { name: 'Priority' });
    expect(updated?.name).toBe('Priority');
  });

  it('deletes a field-definition', async () => {
    const created = await service.create({ project_id: projectId, key: 'assignee' });
    await service.delete(String(created._id));
    const after = await service.findById(String(created._id));
    expect(after).toBeNull();
  });

  it('paginates field-definitions with filters', async () => {
    await service.create({ project_id: projectId, key: 'alpha', name: 'Alpha' });
    await service.create({ project_id: projectId, key: 'beta', name: 'Beta' });
    const ProjectModel = mongoConnection.model('Project');
    const other = await ProjectModel.create({ name: 'Project B' });
    await service.create({ project_id: String(other._id), key: 'gamma' });

    const result = await service.getPaginated({
      page: 1,
      limit: 2,
      sorts: [{ name: 1 }],
      filters: { project_id: projectId },
    } as any);

    expect(result.meta.total).toBe(2);
    expect(result.data.length).toBe(2);
    expect(result.data[0].name).toBe('Alpha');
    expect(result.data[1].name).toBe('Beta');
  });

  it('validates project relation on create', async () => {
    await expect(
      service.create({ project_id: new Types.ObjectId().toString(), key: 'x' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('validates project relation on update', async () => {
    const created = await service.create({ project_id: projectId, key: 'u' });
    await expect(
      service.update(String(created._id), { project_id: new Types.ObjectId().toString() }),
    ).rejects.toThrow(NotFoundException);
  });
});
