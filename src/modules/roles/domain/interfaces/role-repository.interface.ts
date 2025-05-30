import { Role } from "../entities/role.entity";

// domain/interfaces/role-repository.interface.ts
export interface IRoleRepository {
    create(role: Role): Promise<void>;
    findAll(): Promise<Role[]>;
    findById(id: string): Promise<Role | null>;
    update(id: string, data: Partial<Role>): Promise<Role | null>;
    delete(id: string): Promise<void>;
}
