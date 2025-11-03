import { Injectable, NotFoundException } from '@nestjs/common';
import { FieldRepository } from '../../domain/repositories/field.repository';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto';
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto';
import { Field } from '../../domain/entities/field.entity';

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

  findAll(): Promise<Field[]> {
    return this.repo.findAll();
  }

  findById(id: string): Promise<Field | null> {
    return this.repo.findById(id);
  }

  async getPaginated(query: PaginationQueryDto<any>): Promise<PaginatedResult<Field>> {
    return this.repo.findPaginated(query);
  }

  async create(data: any): Promise<Field> {
    await this.ensureProject(data.project_id);
    return this.repo.create(data);
  }

  async update(id: string, data: any): Promise<Field | null> {
    if (data.project_id) {
      await this.ensureProject(data.project_id);
    }
    return this.repo.update(id, data);
  }

  async delete(id: string): Promise<Field | null> {
    return this.repo.delete(id);
  }
}
