import { ProspectField } from '../entities/prospect-field.entity';

export abstract class ProspectFieldRepository {
  abstract create(field: ProspectField): Promise<ProspectField>;
  abstract findAll(): Promise<ProspectField[]>;
  abstract findById(id: string): Promise<ProspectField | null>;
  abstract update(id: string, data: Partial<ProspectField>): Promise<ProspectField | null>;
  abstract delete(id: string): Promise<ProspectField | null>;
}
