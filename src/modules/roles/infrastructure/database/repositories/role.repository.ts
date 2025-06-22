import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { MongoServerError } from "mongodb";
import { Role } from "../../../domain/entities/role.entity";
import { PaginationQueryDto } from "src/shared/application/dtos/pagination-query.dto";
import { PaginatedResult } from "src/shared/application/dtos/paginationMeta.dto";
import { RoleFiltersDto } from "../../../application/dto/role-filters.dto";
import { RoleRepository } from "../../../domain/repositories/role.repository";
import { RoleAlreadyExistsError } from "../../../domain/errors/roleAlreadyExists.error";
import { prepareSortArgument } from "src/shared/utils/convert-sort-array";


@Injectable()
export class MongoRoleRepository implements RoleRepository {
    constructor(
        @InjectModel('Role') private roleModel: Model<Role>,
    ) { }

    async create(role: Role): Promise<Role> {
        try {
            const createdRole = new this.roleModel(role);
            return await createdRole.save();
        } catch (error: any) {
            if (error instanceof MongoServerError && error.code === 11000) {
                throw new RoleAlreadyExistsError();
            }
            throw error;
        }
    }

    async findAll(): Promise<Role[]> {
        return this.roleModel.find();
    }

    async findById(id: string): Promise<Role | null> {
        return this.roleModel.findById(id);
    }

    async findPaginated(query: PaginationQueryDto<RoleFiltersDto>,): Promise<PaginatedResult<Role>> {
        const { page = 1, limit = 10, search, sorts, filters = {} } = query;

        const { ...rest } = filters as RoleFiltersDto;


        const mongoFilters: { [key: string]: unknown } = { ...rest };

        if (search) {
            const regex = new RegExp(search, 'i');
            mongoFilters.name = regex;
        }

        const sortArg = prepareSortArgument(sorts);

        console.log("mongoFilters", mongoFilters)

        const [data, total = 0] = await Promise.all([
            this.roleModel
                .find(mongoFilters)
                .sort(sortArg)
                .skip((page! - 1) * limit)
                .limit(limit),
            this.roleModel.countDocuments(mongoFilters),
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
