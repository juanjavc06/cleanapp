import { Injectable, NotFoundException, ConflictException } from "@nestjs/common";
import { RoleRepository } from "../../domain/repositories/role.repository";
import { RoleAlreadyExistsError } from "../../domain/errors/roleAlreadyExists.error";
import { Role } from "../../domain/entities/role.entity";
import { CreateRoleDto } from "../dto/createRole.dto";
import { mapUpdateRoleDtoToRole, mapCreateRoleDtoToRole } from "../mappers/role.mapper";
import { UpdateRoleDto } from "../dto/updateRole.dto";
import { PaginationQueryDto } from "src/shared/application/dtos/pagination-query.dto";
import { PaginatedResult } from "src/shared/application/dtos/paginationMeta.dto";
import { RoleFiltersDto } from "../dto/role-filters.dto";


@Injectable()  
export class RoleService {
    constructor(
        private readonly roleRepository: RoleRepository,
    ) {}

    async createRole(role: CreateRoleDto): Promise<Role> {
        try {
            return await this.roleRepository.create(mapCreateRoleDtoToRole(role));
        } catch (error) {
            if (error instanceof RoleAlreadyExistsError) {
                throw new ConflictException(error.message);
            }
            throw new ConflictException(error.message);
        }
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

            //         if (error instanceof RoleAlreadyExistsError) {
            //     throw new ConflictException(error.message);
            // }

        // console.log("role",role)

        // throw new ConflictException("t");
        // return ;

        const existingRole = await this.roleRepository.findById(id);
        if (!existingRole) {
            throw new NotFoundException(`Role ${id} no encontrado`);
        }

        const newRole = mapUpdateRoleDtoToRole(role, existingRole);
        const updated = await this.roleRepository.update(id, newRole);

        if (!updated) {
          throw new NotFoundException(`No se pudo actualizar el role ${id}`);
        }

        return updated;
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
    }


    async getRoles(
        query: PaginationQueryDto<RoleFiltersDto>,
    ): Promise<PaginatedResult<Role>> {

        // Aquí puedes añadir lógica de negocio, como añadir filtros por rol del usuario
        const result = await this.roleRepository.findPaginated(query);
        console.log("QUERY", result)

        return result;
      }
}
