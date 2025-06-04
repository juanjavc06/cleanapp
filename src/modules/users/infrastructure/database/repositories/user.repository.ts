import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { User } from "../../../domain/entity/user.entity";
import { UserProps } from "src/modules/users/domain/interfaces/user-props.interface";



@Injectable()
export class UserRepository {
    constructor(
        @InjectModel('User') private userModel: Model<User>,
    ) {}

    async create(user: User): Promise<User> {
        const createdUser = new this.userModel(user, { new: true });
        return createdUser.save();
    }
}