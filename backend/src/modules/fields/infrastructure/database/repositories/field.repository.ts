import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto';
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto';
import { prepareSortArgument } from 'src/shared/utils/convert-sort-array';

@Injectable()
export class MongoFieldRepository {
  constructor(@InjectModel('Field') private readonly model: Model<any>) {}

  async findAll(): Promise<any[]> {
    return this.model.find();
  }

  async findById(id: string): Promise<any | null> {
    return this.model.findById(id);
  }

  async create(data: any): Promise<any> {
    const created = new this.model(data);
    return created.save();
  }

  async update(id: string, data: any): Promise<any | null> {
    return this.model.findByIdAndUpdate(id, data, { new: true });
  }

  async delete(id: string): Promise<void> {
    await this.model.findByIdAndDelete(id);
  }

  async findPaginated(
    query: PaginationQueryDto<any>,
  ): Promise<PaginatedResult<any>> {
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
      data,
      meta: {
        total,
        limit: limit,
        pages: Math.ceil(total / limit),
        page: page,
      },
    };
  }
}
