import { Role } from "../entities/role.entity";
import { PaginationQueryDto } from "src/shared/application/dtos/pagination-query.dto";
import { PaginatedResult } from "src/shared/application/dtos/paginationMeta.dto";
import { RoleFiltersDto } from "../../application/dto/role-filters.dto";

export abstract class RoleRepository {
    abstract create(role: Role): Promise<Role>;
    abstract findAll(): Promise<Role[]>;
    abstract findById(id: string): Promise<Role | null>;
    abstract findPaginated(query: PaginationQueryDto<RoleFiltersDto>): Promise<PaginatedResult<Role>>;
    abstract update(id: string, data: Partial<Role>): Promise<Role | null>;
    abstract delete(id: string): Promise<Role | null>;
}
