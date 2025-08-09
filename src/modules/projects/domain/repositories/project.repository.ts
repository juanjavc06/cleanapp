import { Project } from "../entities/project.entity";

export abstract class ProjectRepository {
    abstract create(project: Project): Promise<Project>;
    abstract findById(id: string): Promise<Project | null>;
    abstract update(id: string, data: Partial<Project>): Promise<Project | null>;
    abstract delete(id: string): Promise<Project | null>;
}