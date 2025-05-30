import { Injectable, NotFoundException } from "@nestjs/common";
import { RoleRepository } from "../../infrastructure/database/repositories/role.repository";
import { Role } from "../../domain/entities/role.entity";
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
        const role = await this.roleRepository.findById(id);
        if (!role) {
            throw new NotFoundException(`Role ${id} no encontrado`);
        }
        return role;
    }

    async updateRole(id: string, role: UpdateRoleDto): Promise<Role | null> {
        const existingRole = await this.roleRepository.findById(id);
        if (!existingRole) {
            throw new NotFoundException(`Role ${id} no encontrado`);
        }

        const updated = await this.roleRepository.update(id, mapUpdateRoleDtoToRole(role, existingRole));

        if (!updated) {
          throw new NotFoundException(`No se pudo actualizar el role ${id}`);
        }
        
        return this.roleRepository.update(id, mapUpdateRoleDtoToRole(role, existingRole));
    }

    async deleteRole(id: string): Promise<Role | null> {
        const role = await this.roleRepository.findById(id);
        if (!role) {
            throw new NotFoundException(`Role ${id} no encontrado`);
        }
        const deleted = await this.roleRepository.delete(id);
        if (!deleted) {
          throw new NotFoundException(`Role ${id} no encontrado`);
        }
        return deleted;
        // return this.roleRepository.delete(id);
    }
}
