import { Injectable, NotFoundException } from '@nestjs/common';
import { Project } from '../../domain/entities/project.entity';
import { ProjectProps, ProjectUpdateProps } from '../../domain/interfaces/project-props.interface';
import { ProjectRepository } from '../../domain/repositories/project.repository';

@Injectable()
export class ProjectService {
    constructor(private readonly projectRepository: ProjectRepository) {}

    async createProject(projectProps: ProjectProps): Promise<Project> {
        return this.projectRepository.create(Project.create(projectProps));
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