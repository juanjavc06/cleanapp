import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Role } from "../../../domain/entities/role.entity";
import { PaginationQueryDto } from "src/shared/application/dtos/pagination-query.dto";
import { PaginatedResult } from "src/shared/application/dtos/paginationMeta.dto";


@Injectable()
export class RoleRepository {
    constructor(
        @InjectModel('Role') private roleModel: Model<Role>,
    ) {}

    async create(role: Role): Promise<Role> {
        const createdRole = new this.roleModel(role);
        return createdRole.save();
    }

    async findAll(): Promise<Role[]> {
        return this.roleModel.find();
    }

    async findById(id: string): Promise<Role | null> {
        return this.roleModel.findById(id);
    }

    async findPaginated(query: PaginationQueryDto): Promise<PaginatedResult<Role>> {
        const { page = 1, limit = 10, sortBy, sortOrder, filters = {} } = query;
    
        const [data, total = 0] = await Promise.all([
          this.roleModel
            .find(filters)
            .sort({ [sortBy!]: sortOrder === 'asc' ? 1 : -1 })
            .skip((page! - 1) * limit)
            .limit(limit),
          this.roleModel.countDocuments(filters),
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

    async update(id: string, data: Partial<Role>): Promise<Role | null> {
        return this.roleModel.findByIdAndUpdate(id, data, { new: true });
    }

    async delete(id: string): Promise<Role | null> {
        return this.roleModel.findByIdAndDelete(id);
    }


    
}
