import { Test, TestingModule } from "@nestjs/testing";
import { UserService } from "../user.service";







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
                // { provide: UserRepository, useValue: mockRepo },
            ],
        }).compile();

        service = module.get<UserService>(UserService);
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    //Debe crear un usuario
    //Debe lanzar un error con el correo repetido.

    //Debe actualizar un usuario
    //Debe lanzar un error con el correo repetido
    //Debe lanzar un error con el id no encontrado
    

    //Debe eliminar un usuario
    //Debe lanzar un error con el id no encontrado
    
    //Debe buscar un usuario
    //Debe lanzar un error con el id no encontrado
    
    //Debe paginar todos los usuarios
    //Debe buscar con el filtrado.


    it("Debe crear un usuario", async () => {
        
    })
})

    