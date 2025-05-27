import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';
import { RoleSchema } from '../../schemas/role.schema';
import { RoleRepository } from '../role.repository';
import { Role } from '../../../../domain/interfaces/role.interface';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose, { Connection } from 'mongoose';

describe('RoleRepository', () => {
  let repository: RoleRepository;
  let mongod: MongoMemoryServer;
  let mongoConnection: Connection;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    const module: TestingModule = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(uri),
        MongooseModule.forFeature([{ name: 'Role', schema: RoleSchema }])
      ],
      providers: [RoleRepository],
    }).compile();

    repository = module.get<RoleRepository>(RoleRepository);

    // Para limpieza manual si lo necesitas después
    mongoConnection = mongoose.connection;
  });

  afterAll(async () => {
    await mongoConnection.dropDatabase();
    await mongoConnection.close();
    await mongod.stop();
  });

  afterEach(async () => {
    const model = mongoConnection.model<Role>('Role');
    await model.deleteMany({});
  });

  const mockPermissions = [
    {
      name: 'Permiso Test',
      title: 'permiso-test',
      description: 'Este es un permiso de test',
      required: [],
      permissions: [
        {
          name: 'Permiso Sub',
          title: 'permiso-sub',
          description: 'Este es un permiso hijo',
          required: [],
          permissions: [],
        },
      ],
    },
  ];

  // it('Debe crear un rol correctamente', async () => {
  //   const role = await repository.create({
  //     name: 'Admin',
  //     description: 'Administrador',
  //     permissions: mockPermissions,
  //   });

  //   expect(role).toBeDefined();
  //   expect(role.name).toBe('Admin');
  //   expect(role.permissions[0].name).toBe('Permiso Test');
  // });

  // it('Debe encontrar todos los roles', async () => {
  //   await repository.create({ name: 'Uno', permissions: [] });
  //   await repository.create({ name: 'Dos', permissions: [] });

  //   const result = await repository.findAll();
  //   expect(result.length).toBe(2);
  // });

  // it('Debe encontrar un rol por ID', async () => {
  //   const role = await repository.create({ name: 'Consulta', permissions: [] });
  //   const found = await repository.findById(role._id.toString());
  //   expect(found?.name).toBe('Consulta');
  // });

  // it('Debe actualizar un rol', async () => {
  //   const role = await repository.create({ name: 'Actualizado', permissions: [] });

  //   const updated = await repository.update(role._id.toString(), {
  //     name: 'Modificado',
  //   });

  //   expect(updated?.name).toBe('Modificado');
  // });

  // it('Debe eliminar un rol', async () => {
  //   const role = await repository.create({ name: 'Eliminar', permissions: [] });

  //   const deleted = await repository.delete(role._id.toString());
  //   const found = await repository.findById(role._id.toString());

  //   expect(deleted).toBeDefined();
  //   expect(found).toBeNull();
  // });
});
