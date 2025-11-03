import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MaterialViewRepository } from '../../domain/repositories/material-view.repository';
import { MaterialView } from '../../domain/entities/material-view.entity';

@Injectable()
export class MaterialViewService {
  constructor(
    private readonly repo: MaterialViewRepository,
    @InjectModel('View') private readonly viewModel: Model<any>,
  ) {}

  private async ensureView(view_id: string) {
    const exists = await this.viewModel.exists({ _id: view_id });
    if (!exists) throw new NotFoundException(`View ${view_id} not found`);
  }

  findAll(): Promise<MaterialView[]> {
    return this.repo.findAll();
  }

  findById(id: string): Promise<MaterialView | null> {
    return this.repo.findById(id);
  }

  async create(data: any): Promise<MaterialView> {
    await this.ensureView(data.view_id);
    return this.repo.create(data);
  }

  async update(id: string, data: any): Promise<MaterialView | null> {
    if (data.view_id) await this.ensureView(data.view_id);
    return this.repo.update(id, data);
  }

  async delete(id: string): Promise<MaterialView | null> {
    return this.repo.delete(id);
  }
}
