import { Injectable, NotFoundException } from "@nestjs/common";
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

    async findAllUsers(): Promise<User[]> {
        return this.userRepository.findAll();
    }

    async findUserById(id: string): Promise<User | null> {
        const user = await this.userRepository.findById(id);
        if (!user) {
            throw new NotFoundException(`User ${id} no encontrado`);
        }
        return user;
    }

    async updateUser(id: string, data: Partial<UserProps>): Promise<User | null> {
        const existingUser = await this.userRepository.findById(id);
        if (!existingUser) {
            throw new NotFoundException(`User ${id} no encontrado`);
        }
        const updated = await this.userRepository.update(id, data);
        if (!updated) {
            throw new NotFoundException(`No se pudo actualizar el usuario ${id}`);
        }
        return updated;
    }

    async deleteUser(id: string): Promise<User | null> {
        const deleted = await this.userRepository.delete(id);
        if (!deleted) {
            throw new NotFoundException(`User ${id} no encontrado`);
        }
        return deleted;
    }
}