import { Injectable, NotFoundException } from "@nestjs/common";
import { RoleRepository } from "../../infrastructure/database/repositories/role.repository";
import { Role } from "../../domain/interfaces/role.interface";
import { CreateRoleDto } from "../dto/createRole.dto";
import { mapUpdateRoleDtoToRole, mapCreateRoleDtoToRole } from "../mappers/role.mapper";
import { UpdateRoleDto } from "../dto/updateRole.dto";


@Injectable()  
export class RoleService {
    constructor(
        private readonly roleRepository: RoleRepository,
    ) {}

    async createRole(role: CreateRoleDto): Promise<Role> {
        return this.roleRepository.create(mapCreateRoleDtoToRole(role));
    }

    async findAllRoles(): Promise<Role[]> {
        return this.roleRepository.findAll();
    }

    async findRoleById(id: string): Promise<Role | null> {
        return this.roleRepository.findById(id);
    }

    async updateRole(id: string, role: UpdateRoleDto): Promise<Role | null> {
        const existingRole = await this.roleRepository.findById(id);
        if (!existingRole) {
            throw new NotFoundException(`Role ${id} no encontrado`);
        }
        return this.roleRepository.update(id, mapUpdateRoleDtoToRole(role, existingRole));
    }

    async deleteRole(id: string): Promise<Role | null> {
        return this.roleRepository.delete(id);
    }
}
