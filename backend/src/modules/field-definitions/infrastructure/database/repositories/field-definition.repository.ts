import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto';
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto';
import { prepareSortArgument } from 'src/shared/utils/convert-sort-array';
import { FieldDefinition } from '../../../domain/entities/field-definition.entity';
import { FieldDefinitionRepository } from '../../../domain/repositories/field-definition.repository';

@Injectable()
export class MongoFieldDefinitionRepository implements FieldDefinitionRepository {
  constructor(@InjectModel('FieldDefinition') private readonly model: Model<any>) {}

  private toEntity(doc: any): FieldDefinition {
    if (!doc) return null as unknown as FieldDefinition;
    const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
    return FieldDefinition.fromObject(obj);
  }

  async findAll(): Promise<FieldDefinition[]> {
    const docs = await this.model.find();
    return docs.map((d) => this.toEntity(d));
  }

  async findById(id: string): Promise<FieldDefinition | null> {
    const doc = await this.model.findById(id);
    return doc ? this.toEntity(doc) : null;
  }

  async create(data: any): Promise<FieldDefinition> {
    const created = new this.model(data);
    const saved = await created.save();
    return this.toEntity(saved);
  }

  async update(id: string, data: any): Promise<FieldDefinition | null> {
    const updated = await this.model.findByIdAndUpdate(id, data, { new: true });
    return updated ? this.toEntity(updated) : null;
  }

  async delete(id: string): Promise<FieldDefinition | null> {
    const deleted = await this.model.findByIdAndDelete(id);
    return deleted ? this.toEntity(deleted) : null;
  }

  async findPaginated(
    query: PaginationQueryDto<any>,
  ): Promise<PaginatedResult<FieldDefinition>> {
    const { page = 1, limit = 10, search, sorts, filters = {} } = query;

    const { project_id, type, ...rest } = (filters as any) || {};
    const mongoFilters: any = { ...rest };
    if (project_id) mongoFilters.project_id = project_id;
    if (type) mongoFilters.type = type;

    if (search) {
      const regex = new RegExp(search, 'i');
      mongoFilters.$or = [{ name: regex }, { key: regex }];
    }

    const sortArg = prepareSortArgument(sorts);

    const [data, total = 0] = await Promise.all([
      this.model
        .find(mongoFilters)
        .sort(sortArg)
        .skip((page! - 1) * limit)
        .limit(limit),
      this.model.countDocuments(mongoFilters),
    ]);

    return {
      data: data.map((d) => this.toEntity(d)),
      meta: {
        total,
        limit: limit,
        pages: Math.ceil(total / limit),
        page: page,
      },
    };
  }
}
