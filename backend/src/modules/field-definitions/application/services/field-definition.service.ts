import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { FieldDefinitionRepository } from '../../domain/repositories/field-definition.repository';
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto';
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto';
import { FieldDefinition } from '../../domain/entities/field-definition.entity';

@Injectable()
export class FieldDefinitionService {
  constructor(
    private readonly repo: FieldDefinitionRepository,
    @InjectModel('Project') private readonly projectModel: Model<any>,
  ) {}

  private async ensureProject(project_id: string) {
    const exists = await this.projectModel.exists({ _id: project_id });
    if (!exists) throw new NotFoundException(`Project ${project_id} not found`);
  }

  async getPaginated(query: PaginationQueryDto<any>): Promise<PaginatedResult<FieldDefinition>> {
    return this.repo.findPaginated(query);
  }

  findAll(): Promise<FieldDefinition[]> {
    return this.repo.findAll();
  }

  findById(id: string): Promise<FieldDefinition | null> {
    return this.repo.findById(id);
  }

  async create(data: any): Promise<FieldDefinition> {
    await this.ensureProject(data.project_id);
    return this.repo.create(data);
  }

  async update(id: string, data: any): Promise<FieldDefinition | null> {
    if (data.project_id) await this.ensureProject(data.project_id);
    return this.repo.update(id, data);
  }

  async delete(id: string): Promise<FieldDefinition | null> {
    return this.repo.delete(id);
  }
}
