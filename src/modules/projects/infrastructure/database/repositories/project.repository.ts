import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Project } from '../../../domain/entities/project.entity';
import { ProjectRepository } from '../../../domain/repositories/project.repository';

@Injectable()
export class MongoProjectRepository implements ProjectRepository {
    constructor(@InjectModel('Project') private projectModel: Model<Project>) {}

    async create(project: Project): Promise<Project> {
        const created = new this.projectModel(project);
        return created.save();
    }

    async findById(id: string): Promise<Project | null> {
        return this.projectModel.findById(id);
    }

    async update(id: string, data: Partial<Project>): Promise<Project | null> {
        return this.projectModel.findByIdAndUpdate(id, data, { new: true });
    }

    async delete(id: string): Promise<Project | null> {
        return this.projectModel.findByIdAndDelete(id);
    }
}