import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ViewTemplateRepository } from '../../domain/repositories/view-template.repository';
import { ViewTemplate } from '../../domain/entities/view-template.entity';

@Injectable()
export class ViewTemplateService {
  constructor(
    private readonly repo: ViewTemplateRepository,
    @InjectModel('Project') private readonly projectModel: Model<any>,
  ) {}

  private async ensureProject(project_id: string) {
    const exists = await this.projectModel.exists({ _id: project_id });
    if (!exists) throw new NotFoundException(`Project ${project_id} not found`);
  }

  findAll(): Promise<ViewTemplate[]> {
    return this.repo.findAll();
  }

  findById(id: string): Promise<ViewTemplate | null> {
    return this.repo.findById(id);
  }

  async create(data: any): Promise<ViewTemplate> {
    await this.ensureProject(data.project_id);
    return this.repo.create(data);
  }

  async update(id: string, data: any): Promise<ViewTemplate | null> {
    if (data.project_id) await this.ensureProject(data.project_id);
    return this.repo.update(id, data);
  }

  async delete(id: string): Promise<ViewTemplate | null> {
    return this.repo.delete(id);
  }
}
