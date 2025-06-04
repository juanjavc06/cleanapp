import { Test, TestingModule } from "@nestjs/testing";
import { UserService } from "../user.service";
import { UserRepository } from "src/modules/users/infrastructure/database/repositories/user.repository";
import { User } from "src/modules/users/domain/entity/user.entity";
import { UserProps } from "src/modules/users/domain/interfaces/user-props.interface";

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

    
    //Debe crear un usuario
    it("Debe crear un usuario", async () => {
        mockRepo.create.mockResolvedValue({ name: 'Admin' });

        const result = await service.createUser(
            <UserProps> {
                firstname: 'Admin',
                lastname: 'Admin',
                email: 'admin@admin.com',
                password: 'admin',
                avatar: 'admin',
                color: 'admin',
                role_id: '1',
            }
        );

        expect(result).toEqual({ name: 'Admin' });
        expect(mockRepo.create).toHaveBeenCalledWith(
            expect.any(User)
        );
    })
})

