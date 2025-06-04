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

    findById(id: string): Promise<User | null> {
        throw new Error("Method not implemented.");
    }


}