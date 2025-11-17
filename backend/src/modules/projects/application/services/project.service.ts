import { Injectable, NotFoundException, Inject } from "@nestjs/common";
import { Project } from "../../domain/entities/project.entity";
import {
  ProjectProps,
  ProjectUpdateProps,
} from "../../domain/interfaces/project-props.interface";
import { ProjectRepository } from "../../domain/repositories/project.repository";
import { PaginationQueryDto } from "src/shared/application/dtos/pagination-query.dto";
import { PaginatedResult } from "src/shared/application/dtos/paginationMeta.dto";
import { ProjectFilterDto } from "../dto/project-filters.dto";
import { FileService } from "src/modules/storage/application/services/file.service";
import { ScaffoldingService } from "../services/scaffolding.service";
import { TaskService } from "src/modules/tasks/application/services/task.service";

@Injectable()
export class ProjectService {
  constructor(
    private readonly projectRepository: ProjectRepository,
    private readonly fileService: FileService,
    private readonly scaffolding: ScaffoldingService,
    private readonly taskService: TaskService,

    @Inject('PROJECT_IMAGE_LOCATION') private readonly imageLocation: string,
    @Inject('PROJECT_BANNER_LOCATION') private readonly bannerLocation: string,
  ) {}

  async createProject(
    projectProps: ProjectProps,
    image?: Express.Multer.File,
    banner?: Express.Multer.File,
  ): Promise<Project> {
    const toCreate: ProjectProps = { ...projectProps };

    if (image) {
      const stored = await this.fileService.uploadFile({
        file: image,
        bucket: this.imageLocation,
        path: "",
        url: "/projects/image",
      });
      toCreate.image = stored.url;
    }

    if (banner) {
      const stored = await this.fileService.uploadFile({
        file: banner,
        bucket: this.bannerLocation,
        path: "",
        url: "/projects/banner",
      });
      toCreate.banner = stored.url;
    }

    const created = await this.projectRepository.create(Project.create(toCreate));

    // Lanzar scaffolding en background si se solicita plantilla
    const applyTemplate = (projectProps as any).applyTemplate;
    const categoryId = projectProps.categoryId as string | undefined;
    if (applyTemplate && categoryId) {
      setTimeout(() => {
        this.scaffolding.applyBlueprint({
          projectId: (created as any)._id,
          categoryId,
        });
      }, 0);
    }

    // Encolar task de creación de proyecto (no bloquea la respuesta HTTP)
    try {
      await this.taskService.enqueue("project.create", {
        projectId: (created as any)._id,
        categoryId,
      });
    } catch {
      // Si falla el encolado, no rompemos la creación principal
    }

    return created;
  }

  async getProjects(
    query: PaginationQueryDto<ProjectFilterDto>,
  ): Promise<PaginatedResult<Project>> {
    return this.projectRepository.findPaginated(query);
  }

  async findProjects(): Promise<Project[]> {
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

  async updateProject(
    id: string,
    data: ProjectUpdateProps,
    image?: Express.Multer.File,
    banner?: Express.Multer.File,
  ): Promise<Project | null> {
    const existing = await this.projectRepository.findById(id);
    if (!existing) {
      throw new NotFoundException(`Project ${id} no encontrado`);
    }

    const patch: ProjectUpdateProps = { ...data };

    if (image) {
      const stored = await this.fileService.uploadFile({
        file: image,
        bucket: this.imageLocation,
        path: "",
        url: `/projects/${id}/image`,
      });
      patch.image = stored.url;
    }

    if (banner) {
      const stored = await this.fileService.uploadFile({
        file: banner,
        bucket: this.bannerLocation,
        path: "",
        url: `/projects/${id}/banner`,
      });
      patch.banner = stored.url;
    }

    const updated = await this.projectRepository.update(id, patch as Partial<Project>);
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