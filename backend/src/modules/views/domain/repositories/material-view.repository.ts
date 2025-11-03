import { FilterQuery } from 'mongoose';
import { MaterialView } from '../entities/material-view.entity';

export abstract class MaterialViewRepository {
  abstract findAll(filter?: FilterQuery<any>): Promise<MaterialView[]>;
  abstract findById(id: string): Promise<MaterialView | null>;
  abstract create(data: any): Promise<MaterialView>;
  abstract update(id: string, data: any): Promise<MaterialView | null>;
  abstract delete(id: string): Promise<MaterialView | null>;
}
