import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CustomField } from '../../../domain/entities/custom-field.entity';
import { CustomFieldRepository } from '../../../domain/repositories/custom-field.repository';

@Injectable()
export class MongoCustomFieldRepository implements CustomFieldRepository {
  constructor(@InjectModel('CustomField') private model: Model<CustomField>) {}

  create(field: CustomField): Promise<CustomField> {
    const created = new this.model(field);
    return created.save();
  }

  findAll(): Promise<CustomField[]> {
    return this.model.find();
  }

  findById(id: string): Promise<CustomField | null> {
    return this.model.findById(id);
  }

  update(id: string, data: Partial<CustomField>): Promise<CustomField | null> {
    return this.model.findByIdAndUpdate(id, data, { new: true });
  }

  delete(id: string): Promise<CustomField | null> {
    return this.model.findByIdAndDelete(id);
  }
}
