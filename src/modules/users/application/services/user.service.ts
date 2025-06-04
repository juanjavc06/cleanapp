import { Injectable } from "@nestjs/common";
import { User } from "../../domain/entities/user.entity";
import { UserProps } from "../../domain/interfaces/user-props.interface";
import { UserRepository } from "../../domain/repositories/user.repository";

@Injectable()
export class UserService {
    constructor(
        private readonly userRepository: UserRepository
    ) {}

    async createUser(userProps: UserProps): Promise<User> {
        return this.userRepository.create(User.create(userProps));
    }
}