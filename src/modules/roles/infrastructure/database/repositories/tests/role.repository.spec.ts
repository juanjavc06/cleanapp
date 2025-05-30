import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';
import { RoleSchema } from '../../schemas/role.schema';
import { RoleRepository } from '../role.repository';
import { Role } from '../../../../domain/entities/role.entity';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose, { Connection } from 'mongoose';
import { Permission } from 'src/modules/roles/domain/entities/permission.entity';
import { RoleProps } from 'src/modules/roles/domain/interfaces/role-props.interface';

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
    {
      name: 'Permiso Test',
      title: 'permiso-test',
      description: 'Este es un permiso de test',
      required: [],
      hasPermission: false,
      permissions: [
        {
          name: 'Permiso Sub',
          title: 'permiso-sub',
          description: 'Este es un permiso hijo',
          required: [],
          hasPermission: false,
          permissions: [],
        },
      ],
    },
  ];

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
      expect(role.permissions.length).toBe(1);
    }
  });

  it('Debe encontrar todos los roles', async () => {
    await repository.create(Role.create(<RoleProps>{ name: 'Uno', permissions: [] }));
    await repository.create(Role.create(<RoleProps>{ name: 'Dos', permissions: [] }));

    const result = await repository.findAll();
    expect(result.length).toBe(2);
  });

  it('Debe encontrar un rol por ID', async () => {
    const role = await repository.create(Role.create(<RoleProps>{ name: 'Consulta', permissions: [] }));
    const found = await repository.findById(role._id!);
    expect(found?.name).toBe('Consulta');
  });

  it('Debe actualizar un rol', async () => {
    const role = await repository.create(Role.create(<RoleProps>{ name: 'Actualizado', permissions: [] }));

    const updated = await repository.update(role._id!, {
      name: 'Modificado',
    });

    expect(updated?.name).toBe('Modificado');
  });

  it('Debe eliminar un rol', async () => {
    const role = await repository.create(Role.create(<RoleProps>{ name: 'Eliminar', permissions: [] }));

    const deleted = await repository.delete(role._id!);
    const found = await repository.findById(role._id!);

    expect(deleted).toBeDefined();
    expect(found).toBeNull();
  });
});
