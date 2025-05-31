import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';
import { RoleSchema } from '../../schemas/role.schema';
import { RoleRepository } from '../role.repository';
import { Role } from '../../../../domain/entities/role.entity';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose, { Connection } from 'mongoose';
import { Permission } from 'src/modules/roles/domain/entities/permission.entity';
import { RoleProps } from 'src/modules/roles/domain/interfaces/role-props.interface';
import { PaginationQueryDto, SortOrder } from 'src/shared/application/dtos/pagination-query.dto';
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto';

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



  it('Debe Paginar los roles correctamente', async () => {

    for (let i = 0; i < 30; i++) {
      await repository.create(Role.create(<RoleProps>{ name: `Role ${i}`, permissions: [] }));
    }


    const paginate = await repository.findPaginated({
      page: 1,
      limit: 20,
    })
    const result = await repository.findAll();
    expect(result.length).toBe(20);
    
    

  });


    it('debe retornar una lista paginada de usuarios', async () => {
    const query: PaginationQueryDto = {
      page: 1,
      limit: 2,
      sortBy: 'createdAt',
      sortOrder: SortOrder.DESC,
      filters: { role: 'admin' },
    };

    const fakeUsers: Role[] = [
      Role.create({ name: 'Juan', description: 'Juan', editable: true, type: 1, permissions: [] }),
      Role.create({ name: 'Ana', description: 'Ana', editable: true, type: 1, permissions: [] }),
    ];

    const expectedResult: PaginatedResult<Role> = {
      data: fakeUsers,
      meta: {
        total: 10,
        limit: 2,
        pages: 5,
        page: 1,
      },
    };

    const result = await repository.findPaginated(query);

    expect(result).toEqual(expectedResult);
    expect(result.meta.total).toBe(10);
    expect(result.meta.limit).toBe(2);
    expect(result.meta.pages).toBe(5);
    expect(result.meta.page).toBe(1);
  });
});
