import { Test, TestingModule } from "@nestjs/testing";
import { UserService } from "../user.service";

import { MongoUserRepository } from "src/modules/users/infrastructure/database/repositories/user.repository";
import { UserRepository } from "src/modules/users/domain/repositories/user.repository";
import { UserProps } from "src/modules/users/domain/interfaces/user-props.interface";
import { NotFoundException } from "@nestjs/common";

const mockRepo = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
};

describe('UserService', () => {

    let service: UserService;

    beforeEach(async () => {


        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UserService,
                { provide: UserRepository, useValue: mockRepo },
            ],
        }).compile();

        service = module.get<UserService>(UserService);
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });


    it('debe crear un usuario', async () => {
        mockRepo.create.mockResolvedValue({ 
            _id: '6840752eb89ff36c4853013e',
            name: 'Admin',
            familyName: 'Admin',
            email: 'admin@admin.com',
            password: 'admin',
            avatar: 'admin',
            color: 'admin',
            rolId: '6840752eb89ff36c4853013e',
         });
        const result = await service.createUser(
            <UserProps>{
                name: 'Admin',
                familyName: 'Admin',
                email: 'admin@admin.com',
                password: 'admin',
                avatar: 'admin',
                color: 'admin',
                rolId: '6840752eb89ff36c4853013e',
            },
        );
        expect(result._id).toBe('6840752eb89ff36c4853013e');
        expect(result.name).toBe('Admin');
        expect(result.familyName).toBe('Admin');
        expect(result.email).toBe('admin@admin.com');
        expect(result.password).toBe('admin');
        expect(result.avatar).toBe('admin');
    });

    it('debe obtener un usuario por id', async () => {
        mockRepo.findById.mockResolvedValue({ _id: '1' });
        const result = await service.findUserById('1');
        expect(result).toEqual({ _id: '1' });
    });

    it('debe lanzar error si usuario no existe', async () => {
        mockRepo.findById.mockResolvedValue(null);
        await expect(service.findUserById('1')).rejects.toThrow(NotFoundException);
    });

    it('debe actualizar un usuario existente', async () => {
        mockRepo.findById.mockResolvedValue({ _id: '1' });
        mockRepo.update.mockResolvedValue({ _id: '1', name: 'Nuevo' });
        const result = await service.updateUser('1', { name: 'Nuevo' });
        expect(result).toEqual({ _id: '1', name: 'Nuevo' });
    });

    it('debe lanzar error si al actualizar no existe', async () => {
        mockRepo.findById.mockResolvedValue(null);
        await expect(service.updateUser('1', { name: 'X' })).rejects.toThrow(NotFoundException);
    });

    it('debe eliminar un usuario', async () => {
        mockRepo.delete.mockResolvedValue({ _id: '1' });
        const result = await service.deleteUser('1');
        expect(result).toEqual({ _id: '1' });
    });

    it('debe lanzar error si al eliminar no existe', async () => {
        mockRepo.delete.mockResolvedValue(null);
        await expect(service.deleteUser('1')).rejects.toThrow(NotFoundException);
    });

    //Debe crear un usuario
    // it('Debe lanzar un error porque un usuario ya existe.', async () => {
    //     await expect(mockRepo.create(User.create({
    //         name: 'Admin',
    //         familyName: 'Admin',
    //         email: 'admin@admin.com',
    //         password: 'admin',
    //         avatar: 'admin',
    //         color: 'admin',
    //         rolId: '1',
    //     })))
    //     // .rejects.toThrow(
    //     //     'El usuario ya existe'
    //     // )
    //     ;
    // })  
    // it("Debe crear un usuario", async () => {
    //     mockRepo.create.mockResolvedValue({ name: 'Admin' });
    //     const result = await service.createUser(
    //         <UserProps> {
    //             name: 'Admin',
    //             familyName: 'Admin',
    //             email: 'admin@admin.com',
    //             password: 'admin',
    //             avatar: 'admin',
    //             color: 'admin',
    //             rolId: '64d6d6d6d6d6d6d6d6d6d6d6',
    //         }
    //     );

    //     expect(result).toEqual({ name: 'Admin' });
    //     expect(mockRepo.create).toHaveBeenCalledWith(expect.any(User));
    // })
})

