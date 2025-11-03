import { Injectable, NotFoundException } from '@nestjs/common';
import { FieldRepository } from '../../domain/repositories/field.repository';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto';
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto';

@Injectable()
export class FieldService {
  constructor(
    private readonly repo: FieldRepository,
    @InjectModel('Project') private readonly projectModel: Model<any>,
  ) {}

  private async ensureProject(project_id: string) {
    const exists = await this.projectModel.exists({ _id: project_id });
    if (!exists) throw new NotFoundException(`Project ${project_id} not found`);
  }

  findAll() {
    return this.repo.findAll();
  }

  findById(id: string) {
    return this.repo.findById(id);
  }

  async getPaginated(query: PaginationQueryDto<any>): Promise<PaginatedResult<any>> {
    return this.repo.findPaginated(query);
  }

  async create(data: any) {
    await this.ensureProject(data.project_id);
    return this.repo.create(data);
  }

  async update(id: string, data: any) {
    if (data.project_id) {
      await this.ensureProject(data.project_id);
    }
    return this.repo.update(id, data);
  }

  async delete(id: string) {
    await this.repo.delete(id);
    return { deleted: true };
  }
}
