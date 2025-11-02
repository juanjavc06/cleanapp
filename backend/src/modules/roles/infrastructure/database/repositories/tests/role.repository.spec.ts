import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';
import { RoleSchema } from '../../schemas/role.schema';
import { MongoRoleRepository } from '../role.repository';
import { Role } from '../../../../domain/entities/role.entity';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection } from 'mongoose';
import { RoleProps } from 'src/modules/roles/domain/interfaces/role-props.interface';

describe('RoleRepository', () => {
  let repository: MongoRoleRepository;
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
      providers: [MongoRoleRepository],
    }).compile();

    repository = module.get<MongoRoleRepository>(MongoRoleRepository);
    mongoConnection = module.get<Connection>(getConnectionToken()); // <- este es el correcto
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
    "user|access",
    "user|read",
    "user|create",
    "user|edit",
    "user|delete",
    "role|access",
    "role|read",
    "role|create",
    "role|edit",
    "role|delete",
    "permission|access",
    "permission|read",
    "permission|create",
    "permission|edit",
    "permission|delete",
  ];

  //Debe crear un rol correctamente
  it('Debe crear un rol correctamente', async () => {
    const role = await repository.create(Role.create({
      name: 'Admin',
      description: 'Administrador',
      permissions: mockPermissions //.map((perm) => Permission.create(<PermissionProps>perm)),
    }));

    expect(role).toBeDefined();
    expect(role.name).toBe('Admin');
    expect(role.permissions).toBeDefined();

    if (role.permissions) {
      expect(role.permissions.length).toBe(mockPermissions.length);
    }
  });

  //Debe encontrar todos los roles
  it('Debe encontrar todos los roles', async () => {
    await repository.create(Role.create(<RoleProps>{ name: 'Uno', permissions: [] }));
    await repository.create(Role.create(<RoleProps>{ name: 'Dos', permissions: [] }));

    const result = await repository.findAll();
    expect(result.length).toBe(2);
  });

  //Debe encontrar un rol por ID
  it('Debe encontrar un rol por ID', async () => {
    const role = await repository.create(Role.create(<RoleProps>{ name: 'Consulta', permissions: [] }));
    const found = await repository.findById(role._id!);
    expect(found?.name).toBe('Consulta');
  });

  //Debe actualizar un rol
  it('Debe actualizar un rol', async () => {
    const role = await repository.create(Role.create(<RoleProps>{ name: 'Actualizado', permissions: [] }));

    const updated = await repository.update(role._id!, {
      name: 'Modificado',
    });

    expect(updated?.name).toBe('Modificado');
  });

  //Debe eliminar un rol
  it('Debe eliminar un rol', async () => {
    const role = await repository.create(Role.create(<RoleProps>{ name: 'Eliminar', permissions: [] }));

    const deleted = await repository.delete(role._id!);
    const found = await repository.findById(role._id!);

    expect(deleted).toBeDefined();
    expect(found).toBeNull();
  });


  //Debe paginar los roles
  it('Debe Paginar los roles correctamente', async () => {
    for (let i = 0; i < 30; i++) {
      await repository.create(Role.create(<RoleProps>{ name: `Role ${i}`, permissions: [] }));
    }

    const paginate = await repository.findPaginated({
      page: 1,
      limit: 20,
    })


    // const result = await repository.findAll();
    expect(paginate.data.length).toBe(20);
    expect(paginate.meta.total).toBe(30);
    expect(paginate.meta.pages).toBe(2);

  });
});
