import { Prospect } from '../entities/prospect.entity';

export abstract class ProspectRepository {
  abstract create(prospect: Prospect): Promise<Prospect>;
  abstract findAll(): Promise<Prospect[]>;
  abstract findById(id: string): Promise<Prospect | null>;
  abstract update(id: string, data: Partial<Prospect>): Promise<Prospect | null>;
  abstract delete(id: string): Promise<Prospect | null>;
}
