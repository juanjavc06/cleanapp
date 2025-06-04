import { User } from "../entities/user.entity";

// Dominio o Application
export abstract class UserRepository {
    abstract create(user: User): Promise<User>;
    
    abstract findById(id: string): Promise<User | null>;
  }
  