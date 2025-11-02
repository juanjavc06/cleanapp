import { FieldTemplate } from '../entities/field-template.entity';

export abstract class FieldTemplateRepository {
  abstract create(template: FieldTemplate): Promise<FieldTemplate>;
  abstract findAll(): Promise<FieldTemplate[]>;
  abstract findById(id: string): Promise<FieldTemplate | null>;
  abstract update(id: string, data: Partial<FieldTemplate>): Promise<FieldTemplate | null>;
  abstract delete(id: string): Promise<FieldTemplate | null>;
}
