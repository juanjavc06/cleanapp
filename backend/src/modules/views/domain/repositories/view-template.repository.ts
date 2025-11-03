import { FilterQuery } from 'mongoose';
import { ViewTemplate } from '../entities/view-template.entity';

export abstract class ViewTemplateRepository {
  abstract findAll(filter?: FilterQuery<any>): Promise<ViewTemplate[]>;
  abstract findById(id: string): Promise<ViewTemplate | null>;
  abstract create(data: any): Promise<ViewTemplate>;
  abstract update(id: string, data: any): Promise<ViewTemplate | null>;
  abstract delete(id: string): Promise<ViewTemplate | null>;
}
