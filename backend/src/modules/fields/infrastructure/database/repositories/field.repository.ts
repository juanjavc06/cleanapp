import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto';
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto';
import { prepareSortArgument } from 'src/shared/utils/convert-sort-array';
import { Field } from '../../../domain/entities/field.entity';
import { FieldRepository } from '../../../domain/repositories/field.repository';

@Injectable()
export class MongoFieldRepository implements FieldRepository {
  constructor(@InjectModel('Field') private readonly model: Model<any>) {}

  private toEntity(doc: any): Field {
    if (!doc) return null as unknown as Field;
    const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
    return Field.fromObject(obj);
  }

  async findAll(): Promise<Field[]> {
    const docs = await this.model.find();
    return docs.map((d) => this.toEntity(d));
  }

  async findById(id: string): Promise<Field | null> {
    const doc = await this.model.findById(id);
    return doc ? this.toEntity(doc) : null;
  }

  async create(data: any): Promise<Field> {
    const created = new this.model(data);
    const saved = await created.save();
    return this.toEntity(saved);
  }

  async update(id: string, data: any): Promise<Field | null> {
    const updated = await this.model.findByIdAndUpdate(id, data, { new: true });
    return updated ? this.toEntity(updated) : null;
  }

  async delete(id: string): Promise<Field | null> {
    const deleted = await this.model.findByIdAndDelete(id);
    return deleted ? this.toEntity(deleted) : null;
  }

  async findPaginated(
    query: PaginationQueryDto<any>,
  ): Promise<PaginatedResult<Field>> {
    const { page = 1, limit = 10, search, sorts, filters = {} } = query;

    const { project_id, visible, required, readonly, indexed, unique_per_project, ...rest } =
      (filters as any) || {};
    const mongoFilters: any = { ...rest };
    if (project_id) mongoFilters.project_id = project_id;
    if (visible !== undefined) mongoFilters.visible = visible;
    if (required !== undefined) mongoFilters.required = required;
    if (readonly !== undefined) mongoFilters.readonly = readonly;
    if (indexed !== undefined) mongoFilters.indexed = indexed;
    if (unique_per_project !== undefined) mongoFilters.unique_per_project = unique_per_project;

    if (search) {
      const regex = new RegExp(search, 'i');
      mongoFilters.$or = [{ name: regex }, { field_key: regex }];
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
