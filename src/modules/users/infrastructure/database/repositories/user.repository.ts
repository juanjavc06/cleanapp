import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { User } from "../../../domain/entities/user.entity";
import { UserRepository } from "../../../domain/repositories/user.repository";
import { PaginationQueryDto } from "src/shared/application/dtos/pagination-query.dto";
import { PaginatedResult } from "src/shared/application/dtos/paginationMeta.dto";
import { UserFiltersDto } from "../../../application/dto/user-filters.dto";
import { prepareSortArgument } from "src/shared/utils/convert-sort-array";



@Injectable()
export class MongoUserRepository implements UserRepository {


    constructor(
        @InjectModel('User') private userModel: Model<User>,
    ) {}

    async create(user: User): Promise<User> {
        const createdUser = new this.userModel(user, { new: true });
        return createdUser.save();
    }

    async findAll(): Promise<User[]> {
        return this.userModel.find();
    }

    async findPaginated(
        query: PaginationQueryDto<UserFiltersDto>,
    ): Promise<PaginatedResult<User>> {
        const { page = 1, limit = 10, search, sorts, filters = {} } = query;

        const { ...rest } = filters as UserFiltersDto;
        const mongoFilters: any = { ...rest };
        if (search) {
            const regex = new RegExp(search, 'i');
            mongoFilters.$or = [
                { name: regex },
                { familyName: regex },
                { email: regex },
            ];
        }

        const sortArg = prepareSortArgument(sorts);

        const [data, total = 0] = await Promise.all([
            this.userModel
                .find(mongoFilters)
                .sort(sortArg)
                .skip((page! - 1) * limit)
                .limit(limit),
            this.userModel.countDocuments(mongoFilters),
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

    async findById(id: string, options?: { includeRole?: boolean }): Promise<User | null> {
        let promise = this.userModel.findById(id);

        if (options?.includeRole) {
            promise.populate("rol_id")
        }
        return promise;
    }

    async findByEmail(email: string): Promise<User | null> {
        return this.userModel.findOne({ email });
    }

    async update(id: string, data: Partial<User>): Promise<User | null> {
        return this.userModel.findByIdAndUpdate(id, data, { new: true });
    }

    async delete(id: string): Promise<User | null> {
        return this.userModel.findByIdAndDelete(id);
    }


}