import { RoleEntity } from "./role.entity";


export interface RoleRepository {
    create(role: RoleEntity): Promise<RoleEntity>;
    update(id: string, role: RoleEntity): Promise<RoleEntity>;
    delete(id: string): Promise<void>;
    findById(id: string): Promise<RoleEntity | null>;
    findAll(): Promise<RoleEntity[]>;
}
