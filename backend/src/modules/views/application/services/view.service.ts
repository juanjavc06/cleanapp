import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ViewRepository } from '../../domain/repositories/view.repository';
import { View } from '../../domain/entities/view.entity';

@Injectable()
export class ViewService {
  constructor(
    private readonly repo: ViewRepository,
    @InjectModel('View') private readonly viewModel: Model<any>,
    @InjectModel('Project') private readonly projectModel: Model<any>,
    @InjectModel('ViewTemplate') private readonly viewTemplateModel: Model<any>,
  ) {}

  private async ensureProject(project_id: string) {
    const exists = await this.projectModel.exists({ _id: project_id });
    if (!exists) throw new NotFoundException(`Project ${project_id} not found`);
  }

  private async ensureViewTemplate(id?: string) {
    if (!id) return;
    const exists = await this.viewTemplateModel.exists({ _id: id });
    if (!exists) throw new NotFoundException(`ViewTemplate ${id} not found`);
  }

  findAll(): Promise<View[]> {
    return this.repo.findAll();
  }

  findById(id: string): Promise<View | null> {
    return this.repo.findById(id);
  }

  async getDefaultByProject(project_id: string): Promise<View | null> {
    await this.ensureProject(project_id);
    const def = await this.viewModel.findOne({ project_id, is_default: true });
    if (def) return View.fromObject(def);
    const anyView = await this.viewModel.findOne({ project_id }).sort({ createdAt: 1 });
    return anyView ? View.fromObject(anyView) : null;
  }

  async create(data: any): Promise<View> {
    await this.ensureProject(data.project_id);
    await this.ensureViewTemplate(data.view_template_id);
    if (data.is_default) {
      await this.viewModel.updateMany(
        { project_id: data.project_id },
        { $set: { is_default: false } },
      );
    }
    return this.repo.create(data);
  }

  async update(id: string, data: any): Promise<View | null> {
    if (data.project_id) await this.ensureProject(data.project_id);
    if (data.view_template_id) await this.ensureViewTemplate(data.view_template_id);
    const existing = await this.viewModel.findById(id);
    if (!existing) throw new NotFoundException(`View ${id} not found`);
    const targetProjectId = data.project_id ?? existing.project_id;
    if (data.is_default) {
      await this.viewModel.updateMany(
        { project_id: targetProjectId, _id: { $ne: id } },
        { $set: { is_default: false } },
      );
    }
    return this.repo.update(id, data);
  }

  async delete(id: string): Promise<View | null> {
    return this.repo.delete(id);
  }
}

