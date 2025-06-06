import { Test, TestingModule } from '@nestjs/testing';
import { RoleService } from '../role.service';
import { RoleRepository } from '../../../domain/repositories/role.repository';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { RoleAlreadyExistsError } from '../../../domain/errors/roleAlreadyExists.error';
import { Role } from 'src/modules/roles/domain/entities/role.entity';
import { CreateRoleDto } from '../../dto/createRole.dto';
import { PaginationQueryDto, SortOrder } from 'src/shared/application/dtos/pagination-query.dto';
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto';

const mockRepo = {
  create: jest.fn(),
  findAll: jest.fn(),
  findById: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findPaginated: jest.fn(),
};

describe('RoleService', () => {
  let service: RoleService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoleService,
        { provide: RoleRepository, useValue: mockRepo },
      ],
    }).compile();

    service = module.get<RoleService>(RoleService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });



  it('debe crear un rol', async () => {
    mockRepo.create.mockResolvedValue({ name: 'Admin' });

    const result = await service.createRole(
      {
        name: 'Admin',
        description: 'Admin',
        editable: true,
        permissions: []
      }
    );

    expect(result).toEqual({ name: 'Admin' });
  });

  it('debe lanzar error si el rol ya existe', async () => {
    const error = new RoleAlreadyExistsError();
    mockRepo.create.mockRejectedValue(error);

    await expect(service.createRole({
      name: 'Admin',
      description: 'Admin',
      editable: true,
      permissions: []
    })).rejects.toThrow(ConflictException);
  });

  it('debe lanzar error si no encuentra el rol por ID', async () => {
    mockRepo.findById.mockResolvedValue(null);

    await expect(service.findRoleById('id-no-existe')).rejects.toThrow(NotFoundException);
  });

  it('debe actualizar un rol existente', async () => {
    const existingRole = <Role>{ _id: '123', name: 'Viejo Nombre' };
    const updatedRole = <CreateRoleDto>{ name: 'Nuevo Nombre' };
  
    mockRepo.findById.mockResolvedValue(existingRole); // ← esto faltaba
    mockRepo.update.mockResolvedValue(updatedRole);
  
    const result = await service.updateRole('123', updatedRole);
    expect(result).toBe(updatedRole);
  });

  it('debe lanzar error si al actualizar el rol no existe', async () => {
    mockRepo.update.mockResolvedValue(null);

    await expect(service.updateRole('123', 
      {
        name: 'X',
        description: 'X',
        editable: true,
        type: 1,
        permissions: []
      }
    )).rejects.toThrow(NotFoundException);
  });

  it('debe eliminar un rol correctamente', async () => {
    const role = { _id: '1', name: 'Eliminar' };
    mockRepo.delete.mockResolvedValue(role);

    const result = await service.deleteRole('1');
    expect(result).toEqual(role);
  });

  it('debe lanzar error si al eliminar el rol no existe', async () => {
    mockRepo.delete.mockResolvedValue(null);
    await expect(service.deleteRole('1')).rejects.toThrow(NotFoundException);

    // expect(await service.deleteRole('1')).rejects.toThrow(NotFoundException);
    // expect(await service.deleteRole('1')).rejects.toThrow(NotFoundException);
  });


  // it('debe retornar una lista paginada de usuarios', async () => {
  //   const query: PaginationQueryDto = {
  //     page: 1,
  //     limit: 20,
  //     sortBy: 'createdAt',
  //     sortOrder: SortOrder.DESC,
  //     filters: { role: 'admin' },
  //   };

  //   const fakeUsers: Role[] = [ 
  //     Role.create({ name: 'Juan', description: 'Juan', editable: true, type: 1, permissions: [] }),
  //     Role.create({ name: 'Ana', description: 'Ana', editable: true, type: 1, permissions: [] }),
  //   ];

  //   const expectedResult: PaginatedResult<Role> = {
  //     data: fakeUsers,
  //     meta: {
  //       total: 2,
  //       limit: 2,
  //       pages: 1,
  //       page: 1,
  //     },
  //   };

  //   mockRepo.findPaginated.mockResolvedValue(expectedResult);

  //   const result = await service.getRoles(query);

  //   expect(result).toEqual(expectedResult);
  //   expect(mockRepo.findPaginated).toHaveBeenCalledWith(query);
  // });
});
