import { User } from "../entities/user.entity";

// Dominio o Application
export abstract class UserRepository {
    abstract create(user: User): Promise<User>;

    abstract findAll(): Promise<User[]>;

    abstract findById(id: string): Promise<User | null>;

    abstract update(id: string, data: Partial<User>): Promise<User | null>;

    abstract delete(id: string): Promise<User | null>;
}
  