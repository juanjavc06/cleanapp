import { User } from "../entities/user.entity";
import { PaginationQueryDto } from "src/shared/application/dtos/pagination-query.dto";
import { PaginatedResult } from "src/shared/application/dtos/paginationMeta.dto";

// Dominio o Application
export abstract class UserRepository {
    abstract create(user: User): Promise<User>;

    abstract findAll(): Promise<User[]>;

    abstract findById(id: string): Promise<User | null>;

    abstract findByEmail(email: string): Promise<User | null>;

    abstract findPaginated(query: PaginationQueryDto): Promise<PaginatedResult<User>>;

    abstract update(id: string, data: Partial<User>): Promise<User | null>;

    abstract delete(id: string): Promise<User | null>;
}
  