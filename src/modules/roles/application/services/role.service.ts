import { Injectable } from "@nestjs/common";
import { RoleRepository } from "../../infrastructure/database/repositories/role.repository";
import { Role } from "../../domain/interfaces/role.interface";


@Injectable()  
export class RoleService {
    constructor(
        private readonly roleRepository: RoleRepository,
    ) {}

    async createRole(role: Role): Promise<Role> {
        return this.roleRepository.create(role);
    }

    async findAllRoles(): Promise<Role[]> {
        return this.roleRepository.findAll();
    }

    async findRoleById(id: string): Promise<Role | null> {
        return this.roleRepository.findById(id);
    }

    async updateRole(id: string, role: Role): Promise<Role | null> {
        return this.roleRepository.update(id, role);
    }

    async deleteRole(id: string): Promise<Role | null> {
        return this.roleRepository.delete(id);
    }
}
