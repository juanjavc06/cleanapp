import { FilterQuery } from 'mongoose';
import { View } from '../entities/view.entity';

export abstract class ViewRepository {
  abstract findAll(filter?: FilterQuery<any>): Promise<View[]>;
  abstract findById(id: string): Promise<View | null>;
  abstract create(data: any): Promise<View>;
  abstract update(id: string, data: any): Promise<View | null>;
  abstract delete(id: string): Promise<View | null>;
}
