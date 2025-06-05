import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { User } from "../../../domain/entities/user.entity";
import { UserRepository } from "../../../domain/repositories/user.repository";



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

    async findById(id: string): Promise<User | null> {
        return this.userModel.findById(id);
    }

    async update(id: string, data: Partial<User>): Promise<User | null> {
        return this.userModel.findByIdAndUpdate(id, data, { new: true });
    }

    async delete(id: string): Promise<User | null> {
        return this.userModel.findByIdAndDelete(id);
    }


}