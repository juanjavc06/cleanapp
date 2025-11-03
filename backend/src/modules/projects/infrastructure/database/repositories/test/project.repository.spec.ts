import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection } from 'mongoose';
import { MongoProjectRepository } from '../project.repository';
import { ProjectSchema } from '../../schemas/project.schema';
import { Project } from '../../../../domain/entities/project.entity';
import { ProjectProps } from '../../../../domain/interfaces/project-props.interface';


// Increase timeout for initial MongoDB binary download/startup
jest.setTimeout(60000);

describe('ProjectRepository', () => {
  let repository: MongoProjectRepository;
  let mongod: MongoMemoryServer;
  let mongoConnection: Connection;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    const module: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(uri),
        MongooseModule.forFeature([{ name: 'Project', schema: ProjectSchema }]),
      ],
      providers: [MongoProjectRepository],
    }).compile();

    repository = module.get<MongoProjectRepository>(MongoProjectRepository);
    mongoConnection = module.get<Connection>(getConnectionToken());
  });

  afterAll(async () => {
    await mongoConnection.dropDatabase();
    await mongoConnection.close();
    await mongod.stop();
  });

  afterEach(async () => {
    const model = mongoConnection.model<Project>('Project');
    await model.deleteMany({});
  });

  it('should sort projects by name', async () => {
    await repository.create(
      Project.create(<ProjectProps>{ name: 'Beta', description: 'b', active: true })
    );
    await repository.create(
      Project.create(<ProjectProps>{ name: 'Alpha', description: 'a', active: true })
    );

    const result = await repository.findPaginated({
      page: 1,
      limit: 10,
      sorts: [{ name: 1 }],
    });

    expect(result.data[0].name).toBe('Alpha');
    expect(result.data[1].name).toBe('Beta');
  });
});