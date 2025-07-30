import { CustomField } from '../entities/custom-field.entity';

export abstract class CustomFieldRepository {
  abstract create(field: CustomField): Promise<CustomField>;
  abstract findAll(): Promise<CustomField[]>;
  abstract findById(id: string): Promise<CustomField | null>;
  abstract update(id: string, data: Partial<CustomField>): Promise<CustomField | null>;
  abstract delete(id: string): Promise<CustomField | null>;
}
