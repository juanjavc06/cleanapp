import { Project } from "../entities/project.entity";
import { PaginationQueryDto } from "src/shared/application/dtos/pagination-query.dto";
import { PaginatedResult } from "src/shared/application/dtos/paginationMeta.dto";
import { ProjectFilterDto } from "../../application/dto/project-filters.dto";

export abstract class ProjectRepository {
    abstract create(project: Project): Promise<Project>;
    abstract findPaginated(query: PaginationQueryDto<ProjectFilterDto>,): Promise<PaginatedResult<Project>>;
    abstract findById(id: string): Promise<Project | null>;
    abstract findAll(): Promise<Project[]>;
    abstract update(id: string, data: Partial<Project>): Promise<Project | null>;
    abstract delete(id: string): Promise<Project | null>;
}