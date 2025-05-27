import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Role } from "../../../domain/interfaces/role.interface";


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
        return this.roleModel.find().exec();
    }

    async findById(id: string): Promise<Role | null> {
        return this.roleModel.findById(id).exec();
    }

    async update(id: string, data: Partial<Role>): Promise<Role | null> {
        return this.roleModel.findByIdAndUpdate(id, data, { new: true }).exec();
    }

    async delete(id: string): Promise<Role | null> {
        return this.roleModel.findByIdAndDelete(id).exec();
    }

    // async create(role: Role): Promise<Role> {
    //     const createdRole = new this.roleModel(role);
    //     return createdRole.save();
    // }
}
