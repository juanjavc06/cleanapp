import { Injectable, NotFoundException } from "@nestjs/common";
import { Project } from "../../domain/entities/project.entity";
import {
  ProjectProps,
  ProjectUpdateProps,
} from "../../domain/interfaces/project-props.interface";
import { ProjectRepository } from "../../domain/repositories/project.repository";
import { PaginationQueryDto } from "src/shared/application/dtos/pagination-query.dto";
import { PaginatedResult } from "src/shared/application/dtos/paginationMeta.dto";
import { ProjectFilterDto } from "../dto/project-filters.dto";

@Injectable()
export class ProjectService {
    constructor(private readonly projectRepository: ProjectRepository) {}

    async createProject(projectProps: ProjectProps): Promise<Project> {
        return this.projectRepository.create(Project.create(projectProps));
    }

      async getProjects(query: PaginationQueryDto<ProjectFilterDto>,): Promise<PaginatedResult<Project>> {
        return this.projectRepository.findPaginated(query);
    }

    async findProjects(): Promise<Project[]>{
        return this.projectRepository.findAll();
    }

    async findProjectById(id: string): Promise<Project> {
        const project = await this.projectRepository.findById(id);
        if (!project) {
            throw new NotFoundException(`Project ${id} no encontrado`);
        }
        return project;
    }
    async findAllProjects(): Promise<Project[]> {
        return this.projectRepository.findAll();
    }

    async updateProject(id: string, data: ProjectUpdateProps): Promise<Project | null> {
        const existing = await this.projectRepository.findById(id);
        if (!existing) {
            throw new NotFoundException(`Project ${id} no encontrado`);
        }
        const updated = await this.projectRepository.update(id, data as Partial<Project>);
        if (!updated) {
            throw new NotFoundException(`No se pudo actualizar el project ${id}`);
        }
        return updated;
    }

    async deleteProject(id: string): Promise<Project | null> {
        const deleted = await this.projectRepository.delete(id);
        if (!deleted) {
            throw new NotFoundException(`Project ${id} no encontrado`);
        }
        return deleted;
    }
}