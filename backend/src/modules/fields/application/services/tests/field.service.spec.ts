import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection, Types } from 'mongoose';
import { FieldSchema } from '../../../infrastructure/database/schemas/field.schema';
import { FieldService } from '../field.service';
import { FieldRepository } from '../../../domain/repositories/field.repository';
import { MongoFieldRepository } from '../../../infrastructure/database/repositories/field.repository';
import { ProjectSchema } from '../../../../projects/infrastructure/database/schemas/project.schema';
import { NotFoundException } from '@nestjs/common';

describe('FieldService', () => {
  let service: FieldService;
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
          { name: 'Field', schema: FieldSchema },
          { name: 'Project', schema: ProjectSchema },
        ]),
      ],
      providers: [
        FieldService,
        { provide: FieldRepository, useClass: MongoFieldRepository },
      ],
    }).compile();

    service = module.get<FieldService>(FieldService);
    mongoConnection = module.get<Connection>(getConnectionToken());
  });

  afterAll(async () => {
    await mongoConnection.dropDatabase();
    await mongoConnection.close();
    await mongod.stop();
  });

  afterEach(async () => {
    const fields = mongoConnection.model('Field');
    const projects = mongoConnection.model('Project');
    await fields.deleteMany({});
    await projects.deleteMany({});
  });

  beforeEach(async () => {
    // create a project to satisfy relation validation
    const ProjectModel = mongoConnection.model('Project');
    const project = await ProjectModel.create({ name: 'Test Project' });
    projectId = String(project._id);
  });

  it('creates and reads a field', async () => {
    const created = await service.create({
      project_id: projectId,
      field_key: 'status',
      name: 'Status',
      visible: true,
    });

    const found = await service.findById(String(created._id));
    expect(found).toBeTruthy();
    expect(found!.field_key).toBe('status');
  });

  it('updates a field', async () => {
    const created = await service.create({
      project_id: projectId,
      field_key: 'priority',
    });

    const updated = await service.update(String(created._id), { name: 'Priority' });
    expect(updated?.name).toBe('Priority');
  });

  it('deletes a field', async () => {
    const created = await service.create({
      project_id: projectId,
      field_key: 'assignee',
    });

    await service.delete(String(created._id));
    const after = await service.findById(String(created._id));
    expect(after).toBeNull();
  });

  it('paginates fields with filters', async () => {
    await service.create({ project_id: projectId, field_key: 'alpha', name: 'Alpha' });
    await service.create({ project_id: projectId, field_key: 'beta', name: 'Beta' });
    // create a second valid project for an out-of-scope field
    const ProjectModel = mongoConnection.model('Project');
    const otherProject = await ProjectModel.create({ name: 'Other' });
    await service.create({ project_id: String(otherProject._id), field_key: 'gamma' });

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
      service.create({ project_id: new Types.ObjectId().toString(), field_key: 'x' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('validates project relation on update', async () => {
    const created = await service.create({ project_id: projectId, field_key: 'u' });
    await expect(
      service.update(String(created._id), { project_id: new Types.ObjectId().toString() }),
    ).rejects.toThrow(NotFoundException);
  });
});
