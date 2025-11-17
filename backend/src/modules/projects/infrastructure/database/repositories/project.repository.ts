import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Project } from '../../../domain/entities/project.entity';
import { ProjectRepository } from '../../../domain/repositories/project.repository';
import { PaginationQueryDto } from "src/shared/application/dtos/pagination-query.dto";
import { PaginatedResult } from "src/shared/application/dtos/paginationMeta.dto";
import { ProjectFilterDto } from "../../../application/dto/project-filters.dto";
import { prepareSortArgument } from "src/shared/utils/convert-sort-array";

@Injectable()
export class MongoProjectRepository implements ProjectRepository {
    constructor(@InjectModel('Project') private projectModel: Model<Project>) {}

    async create(project: Project): Promise<Project> {
        const created = new this.projectModel(project);
        return created.save();
    }

    async findPaginated(query: PaginationQueryDto<ProjectFilterDto>): Promise<PaginatedResult<Project>> {
        const { page = 1, limit = 10, search, sorts, filters = {} } = query;
        const { isTemplate, ...rest } = filters as ProjectFilterDto;

        // Por defecto, ocultar proyectos plantilla (isTemplate: true)
        // Solo si el cliente envía explícitamente isTemplate, usamos ese valor.
        const mongoFilters: any = {
            ...rest,
            ...(typeof isTemplate === 'boolean' ? { isTemplate } : { isTemplate: false }),
        };

        if (search) {
            const regex = new RegExp(search, "i");
            mongoFilters.$or = [{ name: regex }, { description: regex }];
        }
        const sortArg = prepareSortArgument(sorts);
        const [data, total = 0] = await Promise.all([
            this.projectModel.find(mongoFilters).sort(sortArg).skip((page - 1) * limit).limit(limit),
            this.projectModel.countDocuments(mongoFilters),]);
            return {data,meta: {total,limit,pages: Math.ceil(total / limit),page}};
    }
            
    async findById(id: string): Promise<Project | null> {
        return this.projectModel.findById(id);
    }

    async findAll(): Promise<Project[]> {
        // Ocultar proyectos plantilla también en listados simples
        return this.projectModel.find({ isTemplate: false });
    }

    async update(id: string, data: Partial<Project>): Promise<Project | null> {
        return this.projectModel.findByIdAndUpdate(id, data, { new: true });
    }

    async delete(id: string): Promise<Project | null> {
        return this.projectModel.findByIdAndDelete(id);
    }
}